'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useAppointments } from '../../../context/AppointmentContext';

const START_MINUTES = 9 * 60;
const END_MINUTES = 18 * 60;
const HOUR_HEIGHT = 72;
const MINUTE_HEIGHT = HOUR_HEIGHT / 60;

const FESTIVALS: Record<string, string> = {
  '2026-01-26': 'Republic Day',
  '2026-03-04': 'Holi',
  '2026-04-03': 'Good Friday',
  '2026-05-01': 'May Day',
  '2026-08-15': 'Independence Day',
  '2026-08-28': 'Raksha Bandhan',
  '2026-09-04': 'Janmashtami',
  '2026-10-02': 'Gandhi Jayanti',
  '2026-10-20': 'Dussehra',
  '2026-11-08': 'Diwali',
  '2026-11-09': 'Govardhan Puja',
  '2026-11-10': 'Bhai Dooj',
  '2026-11-24': 'Guru Nanak Jayanti',
  '2026-12-25': 'Christmas',
};

type CalendarDate = { date: string };

type DragState = {
  id: string;
  date: string;
  startMinutes: number;
  duration: number;
  pointerOffsetMinutes: number;
};

type ResizeState = {
  id: string;
  date: string;
  startMinutes: number;
  duration: number;
};

type Toast = {
  type: 'success' | 'error';
  title: string;
  message: string;
};

type PendingDrop = {
  id: string;
  originalDate: string;
  originalStartMinutes: number;
  originalSelectedDate: Date;
  newDate: string;
  newStartMinutes: number;
  duration: number;
};

function dateToKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function keyToDate(key: string) {
  return new Date(`${key}T00:00:00`);
}

function startOfWeek(date: Date) {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  result.setDate(result.getDate() - result.getDay());
  return result;
}

function addDays(date: Date, days: number) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

function addMonths(date: Date, months: number) {
  const result = new Date(date);
  result.setMonth(result.getMonth() + months);
  return result;
}

function getDaysForWeek(selectedDate: Date) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const calendarStart = startOfWeek(selectedDate);
  const weekStart = calendarStart < today ? today : calendarStart;

  return Array.from({ length: 7 }, (_, index) => ({
    date: dateToKey(addDays(weekStart, index)),
  }));
}

function formatTime(minutes: number) {
  let hour = Math.floor(minutes / 60);
  const minute = minutes % 60;
  const period = hour >= 12 ? 'PM' : 'AM';
  if (hour > 12) hour -= 12;
  if (hour === 0) hour = 12;

  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(
    2,
    '0'
  )} ${period}`;
}

function parseTime(time: string) {
  const match = time.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (!match) return START_MINUTES;

  let hour = Number(match[1]);
  const minute = Number(match[2]);
  const period = match[3].toUpperCase();

  if (period === 'PM' && hour !== 12) hour += 12;
  if (period === 'AM' && hour === 12) hour = 0;

  return hour * 60 + minute;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function getMinutesFromPointer(
  clientY: number,
  container: HTMLDivElement,
  pointerOffsetMinutes = 0
) {
  const rect = container.getBoundingClientRect();
  const y = clientY - rect.top + container.scrollTop;
  const rawMinutes =
    START_MINUTES + (y / HOUR_HEIGHT) * 60 - pointerOffsetMinutes;

  return clamp(
    Math.round(rawMinutes),
    START_MINUTES,
    END_MINUTES - 1
  );
}

function getDayIndex(weekDays: CalendarDate[], date: string) {
  return weekDays.findIndex((day) => day.date === date);
}

function getDateText(date: string) {
  return keyToDate(date).toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function toInputTime(time: string) {
  const minutes = parseTime(time);
  const hour = Math.floor(minutes / 60);
  const minute = minutes % 60;

  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(
    2,
    '0'
  )}`;
}

function fromInputTime(value: string) {
  const [hourString, minuteString] = value.split(':');
  let hour = Number(hourString);
  const minute = Number(minuteString);
  const period = hour >= 12 ? 'PM' : 'AM';

  if (hour > 12) hour -= 12;
  if (hour === 0) hour = 12;

  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(
    2,
    '0'
  )} ${period}`;
}

function DoctorCalendarPage() {
  const { appointments, rescheduleAppointment } = useAppointments();
  const searchParams = useSearchParams();

  const [selectedDate, setSelectedDate] = useState(
    new Date('2026-09-01T00:00:00')
  );

  const currentMonthStart = useMemo(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  }, []);

  const maxMonthStart = useMemo(() => new Date(2026, 11, 1), []);

  const [miniCalendarMonth, setMiniCalendarMonth] = useState(
    new Date('2026-09-01T00:00:00')
  );

  const [selectedAppointmentId, setSelectedAppointmentId] =
    useState<string | null>(null);

  const [newDate, setNewDate] = useState('2026-09-01');
  const [newStartTime, setNewStartTime] = useState('09:00 AM');
  const [newEndTime, setNewEndTime] = useState('10:00 AM');
  const [durations, setDurations] = useState<Record<string, number>>({});
  const [dragState, setDragState] = useState<DragState | null>(null);

  const [dragPreview, setDragPreview] = useState<{
    date: string;
    startMinutes: number;
  } | null>(null);

  const dragStateRef = useRef<DragState | null>(null);

  const dragPreviewRef = useRef<{
    date: string;
    startMinutes: number;
  } | null>(null);

  const didDragRef = useRef(false);

  const [pendingDrop, setPendingDrop] =
    useState<PendingDrop | null>(null);

  const [resizeState, setResizeState] =
    useState<ResizeState | null>(null);

  const [toast, setToast] = useState<Toast | null>(null);

  const gridRef = useRef<HTMLDivElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const dayColumnRefs = useRef<(HTMLDivElement | null)[]>([]);

  const weekDays = useMemo(
    () => getDaysForWeek(selectedDate),
    [selectedDate]
  );

  const monthCalendarDays = useMemo(() => {
    const monthStart = new Date(
      miniCalendarMonth.getFullYear(),
      miniCalendarMonth.getMonth(),
      1
    );

    const firstDay = monthStart.getDay();

    const daysInMonth = new Date(
      monthStart.getFullYear(),
      monthStart.getMonth() + 1,
      0
    ).getDate();

    const previousMonthDays = new Date(
      monthStart.getFullYear(),
      monthStart.getMonth(),
      0
    ).getDate();

    return Array.from({ length: 42 }, (_, index) => {
      const dayNumber = index - firstDay + 1;
      let date: Date;
      let currentMonth = true;

      if (dayNumber <= 0) {
        date = new Date(
          monthStart.getFullYear(),
          monthStart.getMonth() - 1,
          previousMonthDays + dayNumber
        );
        currentMonth = false;
      } else if (dayNumber > daysInMonth) {
        date = new Date(
          monthStart.getFullYear(),
          monthStart.getMonth() + 1,
          dayNumber - daysInMonth
        );
        currentMonth = false;
      } else {
        date = new Date(
          monthStart.getFullYear(),
          monthStart.getMonth(),
          dayNumber
        );
      }

      return { date, currentMonth };
    });
  }, [miniCalendarMonth]);

  const monthLabel = miniCalendarMonth.toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });

  const weekLabel = useMemo(() => {
    const first = keyToDate(weekDays[0].date);
    const last = keyToDate(weekDays[6].date);

    const firstMonth = first.toLocaleDateString('en-IN', {
      month: 'long',
    });

    const lastMonth = last.toLocaleDateString('en-IN', {
      month: 'long',
    });

    const firstDay = first.getDate();
    const year = last.getFullYear();

    return firstMonth === lastMonth
      ? `${firstMonth} ${firstDay}, ${year}`
      : `${firstMonth} ${firstDay} – ${lastMonth} ${year}`;
  }, [weekDays]);

  const todayKey = dateToKey(new Date());

  const handleDateSelect = (date: Date) => {
    const selected = new Date(date);
    selected.setHours(0, 0, 0, 0);
    setSelectedDate(selected);

    if (pendingDrop) {
      const newDateKey = dateToKey(selected);

      setPendingDrop((prev) =>
        prev ? { ...prev, newDate: newDateKey } : null
      );

      setNewDate(newDateKey);
    }
  };

  const handleToday = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    setSelectedDate(today);
  };

  const moveWeek = (direction: number) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const calendarStart = startOfWeek(selectedDate);
    const currentWeekStart =
      calendarStart < today ? today : calendarStart;

    const nextStart = addDays(
      currentWeekStart,
      direction * 7
    );

    if (
      nextStart < today ||
      nextStart > new Date(2026, 11, 31)
    )
      return;

    setSelectedDate(nextStart);
  };

  const moveMiniMonth = (direction: number) => {
    const nextMonth = addMonths(miniCalendarMonth, direction);

    const normalizedNextMonth = new Date(
      nextMonth.getFullYear(),
      nextMonth.getMonth(),
      1
    );

    if (normalizedNextMonth < currentMonthStart) return;
    if (normalizedNextMonth > maxMonthStart) return;

    setMiniCalendarMonth(normalizedNextMonth);
  };

  const miniAtMinimum =
    miniCalendarMonth.getFullYear() ===
      currentMonthStart.getFullYear() &&
    miniCalendarMonth.getMonth() ===
      currentMonthStart.getMonth();

  const miniAtMaximum =
    miniCalendarMonth.getFullYear() ===
      maxMonthStart.getFullYear() &&
    miniCalendarMonth.getMonth() ===
      maxMonthStart.getMonth();

  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const handledRescheduleQueryRef = useRef<string | null>(null);

  useEffect(() => {
    const appointmentId = searchParams.get('reschedule');

    if (!appointmentId) {
      handledRescheduleQueryRef.current = null;
      return;
    }

    if (
      handledRescheduleQueryRef.current === appointmentId
    )
      return;

    const appointment = appointments.find(
      (item) => item.id === appointmentId
    );

    if (!appointment) return;

    handledRescheduleQueryRef.current = appointmentId;

    const start = parseTime(appointment.timeSlot);
    const duration = durations[appointment.id] || 60;

    setSelectedDate(keyToDate(appointment.date));
    setSelectedAppointmentId(appointment.id);
    setNewDate(appointment.date);
    setNewStartTime(appointment.timeSlot);
    setNewEndTime(
      formatTime(Math.min(start + duration, END_MINUTES))
    );
  }, [searchParams, appointments, durations]);

  const openAppointment = (appointment: any) => {
    const start = parseTime(appointment.timeSlot);
    const duration = durations[appointment.id] || 60;

    if (pendingDrop) {
      setSelectedDate(pendingDrop.originalSelectedDate);
      setPendingDrop(null);
    }

    setSelectedAppointmentId(appointment.id);
    setNewDate(appointment.date);
    setNewStartTime(appointment.timeSlot);
    setNewEndTime(
      formatTime(Math.min(start + duration, END_MINUTES))
    );
  };

  const isBooked = (
    date: string,
    time: string,
    currentId?: string
  ) =>
    appointments.some(
      (appointment) =>
        appointment.id !== currentId &&
        appointment.date === date &&
        appointment.timeSlot === time &&
        appointment.status !== 'CANCELLED'
    );

  const confirmReschedule = () => {
    if (!selectedAppointmentId) return;

    if (isBooked(newDate, newStartTime, selectedAppointmentId)) {
      setToast({
        type: 'error',
        title: 'Unable to Reschedule',
        message: 'This date and time is already booked.',
      });
      return;
    }

    const start = parseTime(newStartTime);
    const end = parseTime(newEndTime);

    if (end <= start) {
      setToast({
        type: 'error',
        title: 'Invalid Time',
        message: 'End time must be later than start time.',
      });
      return;
    }

    if (start < START_MINUTES || end > END_MINUTES) {
      setToast({
        type: 'error',
        title: 'Invalid Time',
        message:
          'Appointment time must be between 9:00 AM and 6:00 PM.',
      });
      return;
    }

    const appointment = appointments.find(
      (item) => item.id === selectedAppointmentId
    );

    if (!appointment) return;

    const duration = end - start;

    rescheduleAppointment(
      appointment.id,
      newDate,
      newStartTime,
      newEndTime
    );

    setDurations((previous) => ({
      ...previous,
      [appointment.id]: duration,
    }));

    setSelectedDate(keyToDate(newDate));
    setSelectedAppointmentId(null);
    setPendingDrop(null);

    setToast({
      type: 'success',
      title: 'Appointment Rescheduled Successfully',
      message: `${appointment.patientName}'s appointment is now ${getDateText(
        newDate
      )} at ${newStartTime}.`,
    });
  };

  const startAppointmentDrag = (
    event: React.PointerEvent,
    appointment: any
  ) => {
    event.preventDefault();
    event.stopPropagation();

    didDragRef.current = false;

    const calendar = scrollRef.current;
    if (!calendar) return;

    const appointmentStart = parseTime(appointment.timeSlot);
    const duration = durations[appointment.id] || 60;

    const eventElement =
      event.currentTarget as HTMLElement;

    const eventRect =
      eventElement.getBoundingClientRect();

    const pointerOffsetMinutes =
      ((event.clientY - eventRect.top) / HOUR_HEIGHT) * 60;

    const newDragState: DragState = {
      id: appointment.id,
      date: appointment.date,
      startMinutes: appointmentStart,
      duration,
      pointerOffsetMinutes,
    };

    const newPreview = {
      date: appointment.date,
      startMinutes: appointmentStart,
    };

    dragStateRef.current = newDragState;
    dragPreviewRef.current = newPreview;

    setDragState(newDragState);
    setDragPreview(newPreview);

    document.body.style.userSelect = 'none';
    document.body.style.cursor = 'grabbing';
  };

  useEffect(() => {
    if (!dragState) return;

    const handlePointerMove = (event: PointerEvent) => {
      const calendar = scrollRef.current;
      const grid = gridRef.current;
      const currentDrag = dragStateRef.current;

      if (!calendar || !grid || !currentDrag) return;

      didDragRef.current = true;

      let targetDayIndex = -1;

      for (let index = 0; index < 7; index++) {
        const column = dayColumnRefs.current[index];
        if (!column) continue;

        const rect = column.getBoundingClientRect();

        if (
          event.clientX >= rect.left &&
          event.clientX < rect.right
        ) {
          targetDayIndex = index;
          break;
        }
      }

      if (targetDayIndex === -1) {
        let closestDistance = Number.POSITIVE_INFINITY;

        for (let index = 0; index < 7; index++) {
          const column = dayColumnRefs.current[index];
          if (!column) continue;

          const rect = column.getBoundingClientRect();
          const center = rect.left + rect.width / 2;
          const distance = Math.abs(
            event.clientX - center
          );

          if (distance < closestDistance) {
            closestDistance = distance;
            targetDayIndex = index;
          }
        }
      }

      targetDayIndex = clamp(targetDayIndex, 0, 6);

      const targetDate =
        weekDays[targetDayIndex].date;

      const targetMinutes = getMinutesFromPointer(
        event.clientY,
        calendar,
        currentDrag.pointerOffsetMinutes
      );

      const newPreview = {
        date: targetDate,
        startMinutes: targetMinutes,
      };

      dragPreviewRef.current = newPreview;
      setDragPreview(newPreview);
    };

    const cleanupDrag = () => {
      dragStateRef.current = null;
      dragPreviewRef.current = null;

      setDragState(null);
      setDragPreview(null);

      document.body.style.userSelect = '';
      document.body.style.cursor = '';

      window.setTimeout(() => {
        didDragRef.current = false;
      }, 0);
    };

    const handlePointerUp = () => {
      const currentDrag = dragStateRef.current;
      const preview = dragPreviewRef.current;

      if (!currentDrag) {
        cleanupDrag();
        return;
      }

      const appointment = appointments.find(
        (item) => item.id === currentDrag.id
      );

      if (!appointment) {
        cleanupDrag();
        return;
      }

      if (!preview || !didDragRef.current) {
        cleanupDrag();
        return;
      }

      const movedToDifferentSlot =
        preview.date !== currentDrag.date ||
        preview.startMinutes !== currentDrag.startMinutes;

      if (!movedToDifferentSlot) {
        cleanupDrag();
        return;
      }

      const newTime = formatTime(
        preview.startMinutes
      );

      const duration = currentDrag.duration;

      const endMinutes = Math.min(
        preview.startMinutes + duration,
        END_MINUTES
      );

      setPendingDrop({
        id: appointment.id,
        originalDate: appointment.date,
        originalStartMinutes: currentDrag.startMinutes,
        originalSelectedDate: new Date(selectedDate),
        newDate: preview.date,
        newStartMinutes: preview.startMinutes,
        duration,
      });

      setSelectedDate(keyToDate(preview.date));
      setSelectedAppointmentId(appointment.id);
      setNewDate(preview.date);
      setNewStartTime(newTime);
      setNewEndTime(formatTime(endMinutes));

      cleanupDrag();
    };

    document.addEventListener(
      'pointermove',
      handlePointerMove
    );

    document.addEventListener(
      'pointerup',
      handlePointerUp
    );

    return () => {
      document.removeEventListener(
        'pointermove',
        handlePointerMove
      );

      document.removeEventListener(
        'pointerup',
        handlePointerUp
      );

      document.body.style.userSelect = '';
      document.body.style.cursor = '';
    };
  }, [dragState, appointments, weekDays]);

  const startResize = (
    event: React.PointerEvent,
    appointment: any
  ) => {
    event.preventDefault();
    event.stopPropagation();

    const start = parseTime(appointment.timeSlot);
    const duration = durations[appointment.id] || 60;

    setResizeState({
      id: appointment.id,
      date: appointment.date,
      startMinutes: start,
      duration,
    });

    document.body.style.userSelect = 'none';
    document.body.style.cursor = 'ns-resize';
  };

  useEffect(() => {
    if (!resizeState) return;

    const handlePointerMove = (event: PointerEvent) => {
      const calendar = scrollRef.current;
      if (!calendar) return;

      const rect = calendar.getBoundingClientRect();

      const y =
        event.clientY - rect.top + calendar.scrollTop;

      const currentMinutes =
        START_MINUTES + (y / HOUR_HEIGHT) * 60;

      const newEnd = clamp(
        Math.round(currentMinutes),
        resizeState.startMinutes + 15,
        END_MINUTES
      );

      const newDuration =
        newEnd - resizeState.startMinutes;

      setDurations((previous) => ({
        ...previous,
        [resizeState.id]: newDuration,
      }));
    };

    const handlePointerUp = () => {
      setResizeState(null);

      document.body.style.userSelect = '';
      document.body.style.cursor = '';

      setToast({
        type: 'success',
        title: 'Appointment Duration Updated',
        message:
          'Appointment duration has been updated successfully.',
      });
    };

    document.addEventListener(
      'pointermove',
      handlePointerMove
    );

    document.addEventListener(
      'pointerup',
      handlePointerUp
    );

    return () => {
      document.removeEventListener(
        'pointermove',
        handlePointerMove
      );

      document.removeEventListener(
        'pointerup',
        handlePointerUp
      );
    };
  }, [resizeState]);

  const hours = Array.from(
    { length: 10 },
    (_, index) => START_MINUTES + index * 60
  );

  const visibleAppointments = appointments.filter(
    (appointment) => appointment.status !== 'CANCELLED'
  );

  const closePanel = () => {
    if (pendingDrop) {
      setSelectedDate(pendingDrop.originalSelectedDate);
      setPendingDrop(null);
    }

    setSelectedAppointmentId(null);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800">
      <header className="h-[78px] bg-white border-b border-slate-200 px-7 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center text-lg shadow-md">
            📅
          </div>

          <div>
            <h1 className="font-bold text-lg">Schedula</h1>
            <p className="text-[11px] text-slate-500">
              Doctor Portal
            </p>
          </div>
        </div>

        <nav className="flex items-center bg-slate-100 rounded-xl p-1 border border-slate-200">
          <Link
            href="/doctors/dashboard"
            className="px-6 py-2.5 rounded-lg text-sm font-semibold text-slate-600 hover:bg-white hover:text-slate-900 transition-all"
          >
            Dashboard
          </Link>

          <Link
            href="/doctors/calendar"
            className="px-6 py-2.5 rounded-lg bg-white text-blue-600 text-sm font-bold shadow-sm"
          >
            Calendar
          </Link>

          <Link
            href="/doctors/appointments"
            className="px-6 py-2.5 rounded-lg text-sm font-semibold text-slate-600 hover:bg-white hover:text-slate-900 transition-all"
          >
            All Appointments
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <div className="text-right hidden md:block">
            <p className="text-sm font-bold">
              Dr. Vivek Tomar
            </p>
            <p className="text-[11px] text-slate-500">
              Doctor
            </p>
          </div>

          <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
            VT
          </div>
        </div>
      </header>

      <main className="p-5">
        <div className="max-w-[1600px] mx-auto bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="h-[78px] px-5 flex items-center justify-between border-b border-slate-200">
            <div className="flex items-center gap-3">
              <button
                onClick={handleToday}
                className="px-5 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold hover:bg-slate-50 transition"
              >
                Today
              </button>

              <h2 className="ml-2 text-xl font-bold">
                {weekLabel}
              </h2>
            </div>

            <div className="px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold">
              Week
            </div>
          </div>

          <div className="flex">
            <aside className="w-[270px] shrink-0 border-r border-slate-200 p-5">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold">
                    {monthLabel}
                  </h3>

                  <div className="flex gap-1">
                    <button
                      onClick={() => moveMiniMonth(-1)}
                      disabled={miniAtMinimum}
                      className="w-8 h-8 rounded-full hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      ‹
                    </button>

                    <button
                      onClick={() => moveMiniMonth(1)}
                      disabled={miniAtMaximum}
                      className="w-8 h-8 rounded-full hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      ›
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-7 mb-3">
                  {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(
                    (day, index) => (
                      <div
                        key={`${day}-${index}`}
                        className="text-center text-[10px] font-bold text-slate-400"
                      >
                        {day}
                      </div>
                    )
                  )}
                </div>

                <div className="grid grid-cols-7 gap-y-2">
                  {monthCalendarDays.map(
                    ({ date, currentMonth }) => {
                      const key = dateToKey(date);
                      const selected =
                        key === dateToKey(selectedDate);
                      const today = key === todayKey;
                      const holiday = FESTIVALS[key];

                      return (
                        <button
                          key={key}
                          onClick={() =>
                            handleDateSelect(date)
                          }
                          title={holiday || undefined}
                          className="relative flex items-center justify-center"
                        >
                          <span
                            className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold transition-all ${
                              selected
                                ? 'bg-blue-600 text-white shadow-md'
                                : today
                                ? 'ring-2 ring-blue-500 text-blue-700'
                                : currentMonth
                                ? 'text-slate-700 hover:bg-slate-100'
                                : 'text-slate-300'
                            }`}
                          >
                            {date.getDate()}
                          </span>

                          {holiday && (
                            <span className="absolute bottom-0 w-1 h-1 rounded-full bg-amber-500" />
                          )}
                        </button>
                      );
                    }
                  )}
                </div>
              </div>

              <div className="mt-8">
                <h3 className="font-bold text-sm mb-3">
                  Festivals
                </h3>

                <div className="space-y-2">
                  {weekDays
                    .filter((day) => FESTIVALS[day.date])
                    .map((day) => (
                      <div
                        key={day.date}
                        className="p-3 rounded-xl bg-amber-50 border border-amber-100"
                      >
                        <p className="text-xs font-bold text-amber-800">
                          🎉 {FESTIVALS[day.date]}
                        </p>

                        <p className="text-[10px] text-amber-600 mt-1">
                          {getDateText(day.date)}
                        </p>
                      </div>
                    ))}

                  {!weekDays.some(
                    (day) => FESTIVALS[day.date]
                  ) && (
                    <p className="text-xs text-slate-400">
                      No festival this week
                    </p>
                  )}
                </div>
              </div>
            </aside>

            <section className="flex-1 min-w-0 overflow-x-auto">
              <div style={{ minWidth: 990 }}>
                <div className="grid grid-cols-[80px_repeat(7,minmax(130px,1fr))] border-b border-slate-200">
                  <div className="h-[105px] flex items-end justify-center pb-3 text-[10px] text-slate-400 font-semibold">
                    GMT +5:30
                  </div>

                  {weekDays.map((day) => {
                    const date = keyToDate(day.date);
                    const isSelected =
                      day.date === dateToKey(selectedDate);
                    const holiday = FESTIVALS[day.date];

                    return (
                      <div
                        key={day.date}
                        className="h-[105px] border-l border-slate-200 flex flex-col items-center justify-center"
                      >
                        <p className="text-[11px] font-bold text-slate-500">
                          {date
                            .toLocaleDateString('en-US', {
                              weekday: 'short',
                            })
                            .toUpperCase()}
                        </p>

                        <div
                          className={`mt-1 w-11 h-11 rounded-full flex items-center justify-center text-xl font-bold ${
                            isSelected
                              ? 'bg-blue-600 text-white shadow-md'
                              : 'text-slate-800'
                          }`}
                        >
                          {date.getDate()}
                        </div>

                        {holiday && (
                          <p className="mt-1 text-[10px] font-bold text-amber-600 max-w-[120px] truncate">
                            {holiday}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div
                  ref={scrollRef}
                  className="h-[720px] overflow-y-auto"
                >
                  <div
                    ref={gridRef}
                    className="relative"
                    style={{
                      minWidth: 990,
                      height:
                        ((END_MINUTES -
                          START_MINUTES +
                          60) /
                          60) *
                        HOUR_HEIGHT,
                    }}
                  >
                    {weekDays.map((day, index) => (
                      <div
                        key={`day-column-${day.date}`}
                        ref={(element) => {
                          dayColumnRefs.current[index] =
                            element;
                        }}
                        className="absolute top-0 bottom-0 pointer-events-none"
                        style={{
                          left: `calc(80px + (${index} * (100% - 80px) / 7))`,
                          width:
                            'calc((100% - 80px) / 7)',
                        }}
                      />
                    ))}

                    {hours.map((hourMinutes) => {
                      const top =
                        ((hourMinutes -
                          START_MINUTES) /
                          60) *
                        HOUR_HEIGHT;

                      return (
                        <div
                          key={hourMinutes}
                          className="absolute left-0 right-0"
                          style={{
                            top,
                            height: HOUR_HEIGHT,
                          }}
                        >
                          <div className="absolute left-0 top-0 w-[80px] h-full border-r border-slate-200">
                            <span className="absolute top-2 right-3 px-1 bg-white text-[11px] font-semibold text-slate-500">
                              {formatTime(hourMinutes)}
                            </span>
                          </div>

                          <div className="absolute left-[80px] right-0 top-0 h-full grid grid-cols-7">
                            {weekDays.map((day) => (
                              <div
                                key={day.date}
                                className="relative border-l border-slate-200 border-t border-slate-100"
                                onClick={(event) => {
                                  if (!pendingDrop) return;

                                  const newDateKey =
                                    day.date;

                                  const calendar =
                                    scrollRef.current;

                                  if (!calendar) return;

                                  const rect =
                                    calendar.getBoundingClientRect();

                                  const y =
                                    event.clientY -
                                    rect.top +
                                    calendar.scrollTop;

                                  const newMinutes = clamp(
                                    Math.round(
                                      START_MINUTES +
                                        (y / HOUR_HEIGHT) *
                                          60
                                    ),
                                    START_MINUTES,
                                    END_MINUTES - 1
                                  );

                                  setPendingDrop((prev) =>
                                    prev
                                      ? {
                                          ...prev,
                                          newDate:
                                            newDateKey,
                                          newStartMinutes:
                                            newMinutes,
                                        }
                                      : null
                                  );

                                  setNewDate(newDateKey);
                                  setNewStartTime(
                                    formatTime(newMinutes)
                                  );

                                  setPendingDrop((prev) => {
                                    if (!prev) return null;

                                    const endMinutes =
                                      Math.min(
                                        newMinutes +
                                          prev.duration,
                                        END_MINUTES
                                      );

                                    setNewEndTime(
                                      formatTime(
                                        endMinutes
                                      )
                                    );

                                    return prev;
                                  });
                                }}
                                style={{
                                  cursor: pendingDrop
                                    ? 'pointer'
                                    : 'default',
                                }}
                              />
                            ))}
                          </div>
                        </div>
                      );
                    })}

                    {Array.from(
                      {
                        length:
                          END_MINUTES - START_MINUTES,
                      },
                      (_, index) => index
                    )
                      .filter(
                        (minute) =>
                          minute > 0 && minute % 30 === 0
                      )
                      .map((minute) => (
                        <div
                          key={`half-${minute}`}
                          className="absolute left-[80px] right-0 border-t border-dashed border-slate-100"
                          style={{
                            top:
                              (minute / 60) *
                              HOUR_HEIGHT,
                          }}
                        />
                      ))}

                    {weekDays.map((day, index) => {
                      const holiday = FESTIVALS[day.date];

                      if (!holiday) return null;

                      return (
                        <div
                          key={`holiday-${day.date}`}
                          className="absolute top-0 bottom-0 bg-amber-50/20 pointer-events-none"
                          style={{
                            left: `calc(80px + (${index / 7}) * (100% - 80px))`,
                            width:
                              'calc((100% - 80px) / 7)',
                          }}
                        >
                          <div className="sticky top-0 pt-2 text-center">
                            <span className="inline-block px-2 py-1 rounded-md bg-amber-50 text-[10px] font-bold text-amber-700">
                              🎉 {holiday}
                            </span>
                          </div>
                        </div>
                      );
                    })}

                    {dragPreview && dragState && (
                      <div
                        className="absolute z-30 pointer-events-none"
                        style={{
                          top:
                            ((dragPreview.startMinutes -
                              START_MINUTES) /
                              60) *
                            HOUR_HEIGHT,
                          left: `calc(80px + (${getDayIndex(
                            weekDays,
                            dragPreview.date
                          )} * (100% - 80px) / 7))`,
                          width:
                            'calc((100% - 80px) / 7 - 8px)',
                          height: Math.max(
                            36,
                            (dragState.duration / 60) *
                              HOUR_HEIGHT
                          ),
                          marginLeft: 4,
                        }}
                      >
                        <div className="h-full rounded-lg bg-blue-500/30 border-2 border-blue-500 border-dashed flex items-center px-3">
                          <div className="flex flex-col">
                            <span className="text-xs font-bold text-blue-700">
                              {formatTime(
                                dragPreview.startMinutes
                              )}
                            </span>

                            <span className="text-[10px] font-semibold text-blue-600">
                              –{' '}
                              {formatTime(
                                Math.min(
                                  dragPreview.startMinutes +
                                    dragState.duration,
                                  END_MINUTES
                                )
                              )}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}

                    {visibleAppointments.map(
                      (appointment) => {
                        const normalStart = parseTime(
                          appointment.timeSlot
                        );

                        const isDragging =
                          dragState?.id ===
                          appointment.id;

                        const isPending =
                          pendingDrop?.id ===
                          appointment.id;

                        let displayDate =
                          appointment.date;

                        let displayStart =
                          normalStart;

                        if (
                          isDragging &&
                          dragPreview
                        ) {
                          displayDate =
                            dragPreview.date;
                          displayStart =
                            dragPreview.startMinutes;
                        } else if (isPending) {
                          displayDate =
                            pendingDrop!.newDate;
                          displayStart =
                            pendingDrop!.newStartMinutes;
                        }

                        const dayIndex = getDayIndex(
                          weekDays,
                          displayDate
                        );

                        if (dayIndex === -1)
                          return null;

                        const duration = isPending
                          ? pendingDrop!.duration
                          : durations[
                              appointment.id
                            ] || 60;

                        const top =
                          ((displayStart -
                            START_MINUTES) /
                            60) *
                          HOUR_HEIGHT;

                        const height = Math.max(
                          44,
                          (duration / 60) *
                            HOUR_HEIGHT
                        );

                        return (
                          <div
                            key={appointment.id}
                            onPointerDown={(event) =>
                              startAppointmentDrag(
                                event,
                                appointment
                              )
                            }
                            onClick={() => {
                              if (
                                didDragRef.current
                              )
                                return;

                              if (
                                !dragState &&
                                !resizeState
                              ) {
                                if (pendingDrop) {
                                  const apptStart =
                                    parseTime(
                                      appointment.timeSlot
                                    );

                                  setPendingDrop(
                                    (prev) => {
                                      if (!prev)
                                        return null;

                                      return {
                                        ...prev,
                                        newDate:
                                          appointment.date,
                                        newStartMinutes:
                                          apptStart,
                                        duration:
                                          durations[
                                            appointment.id
                                          ] ||
                                          prev.duration,
                                      };
                                    }
                                  );

                                  setNewDate(
                                    appointment.date
                                  );

                                  setNewStartTime(
                                    appointment.timeSlot
                                  );

                                  const endMinutes =
                                    Math.min(
                                      apptStart +
                                        (durations[
                                          appointment.id
                                        ] || 60),
                                      END_MINUTES
                                    );

                                  setNewEndTime(
                                    formatTime(
                                      endMinutes
                                    )
                                  );

                                  return;
                                }

                                openAppointment(
                                  appointment
                                );
                              }
                            }}
                            className={`absolute z-20 rounded-lg border-l-4 p-2.5 shadow-sm transition-shadow ${
                              isDragging
                                ? 'opacity-40'
                                : 'hover:shadow-lg'
                            } ${
                              appointment.status ===
                              'CONFIRMED'
                                ? 'bg-blue-100 border-blue-600 text-blue-900'
                                : appointment.status ===
                                  'COMPLETED'
                                ? 'bg-emerald-100 border-emerald-600 text-emerald-900'
                                : 'bg-amber-100 border-amber-500 text-amber-900'
                            } cursor-grab active:cursor-grabbing`}
                            style={{
                              top,
                              left: `calc(80px + (${dayIndex} * (100% - 80px) / 7) + 4px)`,
                              width:
                                'calc((100% - 80px) / 7 - 8px)',
                              height,
                              touchAction: 'none',
                              transition:
                                isPending &&
                                !isDragging
                                  ? 'top 300ms cubic-bezier(0.4, 0, 0.2, 1), left 300ms cubic-bezier(0.4, 0, 0.2, 1), height 300ms cubic-bezier(0.4, 0, 0.2, 1)'
                                  : undefined,
                            }}
                          >
                            <div className="flex justify-between gap-2">
                              <div className="min-w-0">
                                <p className="text-[10px] font-bold">
                                  {formatTime(
                                    displayStart
                                  )}{' '}
                                  –{' '}
                                  {formatTime(
                                    Math.min(
                                      displayStart +
                                        duration,
                                      END_MINUTES
                                    )
                                  )}
                                </p>

                                <p className="mt-1 text-xs font-bold truncate">
                                  {
                                    appointment.patientName
                                  }
                                </p>

                                <p className="mt-0.5 text-[10px] opacity-70 truncate">
                                  {appointment.type}
                                </p>
                              </div>

                              <span className="text-xs opacity-50">
                                ⋮⋮
                              </span>
                            </div>

                            <div
                              onPointerDown={(event) =>
                                startResize(
                                  event,
                                  appointment
                                )
                              }
                              className="absolute bottom-0 left-0 right-0 h-3 flex items-center justify-center cursor-ns-resize"
                              title="Drag to change duration"
                            >
                              <div className="w-8 h-1 rounded-full bg-current opacity-30" />
                            </div>
                          </div>
                        );
                      }
                    )}
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>

      {selectedAppointmentId && (
        <div className="fixed inset-0 z-[100]">
          <div className="absolute inset-0 bg-slate-900/30 backdrop-blur-[2px] pointer-events-none" />

          <aside className="absolute right-0 top-0 bottom-0 w-full max-w-[440px] bg-white shadow-2xl p-6 overflow-y-auto">
            {(() => {
              const appointment =
                appointments.find(
                  (item) =>
                    item.id ===
                    selectedAppointmentId
                );

              if (!appointment) return null;

              return (
                <>
                  <div className="flex items-start justify-between pb-5 border-b border-slate-200">
                    <div>
                      <p className="text-xs font-semibold text-blue-600">
                        Reschedule
                      </p>

                      <h2 className="text-xl font-bold mt-1">
                        Appointment
                      </h2>
                    </div>

                    <button
                      onClick={closePanel}
                      className="w-9 h-9 rounded-full hover:bg-slate-100 text-xl"
                    >
                      ×
                    </button>
                  </div>

                  <div className="py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                        {appointment.patientName
                          ?.slice(0, 2)
                          .toUpperCase()}
                      </div>

                      <div>
                        <p className="text-lg font-bold">
                          {appointment.patientName}
                        </p>

                        <p className="text-sm text-slate-500">
                          {appointment.type}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mb-5">
                    <label className="block text-xs font-bold text-slate-600 mb-2">
                      Select Date
                    </label>

                    <input
                      type="date"
                      value={newDate}
                      onChange={(event) => {
                        const value =
                          event.target.value;

                        setNewDate(value);

                        if (pendingDrop) {
                          setPendingDrop((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  newDate: value,
                                }
                              : null
                          );

                          setSelectedDate(
                            keyToDate(value)
                          );
                        }
                      }}
                      className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  <div className="mb-5">
                    <label className="block text-xs font-bold text-slate-600 mb-2">
                      Start Time
                    </label>

                    <input
                      type="time"
                      value={toInputTime(
                        newStartTime
                      )}
                      min="09:00"
                      max="18:00"
                      onChange={(event) => {
                        const newStart =
                          fromInputTime(
                            event.target.value
                          );

                        setNewStartTime(newStart);

                        if (pendingDrop) {
                          const newStartMins =
                            parseTime(newStart);

                          setPendingDrop((prev) => {
                            if (!prev) return null;

                            const newEndMins =
                              Math.min(
                                newStartMins +
                                  prev.duration,
                                END_MINUTES
                              );

                            setNewEndTime(
                              formatTime(
                                newEndMins
                              )
                            );

                            return {
                              ...prev,
                              newStartMinutes:
                                newStartMins,
                              duration:
                                prev.duration,
                            };
                          });
                        }
                      }}
                      className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />

                    <p className="text-[11px] text-slate-400 mt-1">
                      Exact minute selection is
                      supported.
                    </p>
                  </div>

                  <div className="mb-5">
                    <label className="block text-xs font-bold text-slate-600 mb-2">
                      End Time
                    </label>

                    <input
                      type="time"
                      value={toInputTime(newEndTime)}
                      min="09:01"
                      max="18:00"
                      onChange={(event) => {
                        const newEnd =
                          fromInputTime(
                            event.target.value
                          );

                        setNewEndTime(newEnd);

                        if (pendingDrop) {
                          const newEndMins =
                            parseTime(newEnd);

                          setPendingDrop((prev) => {
                            if (!prev) return null;

                            const newDuration =
                              Math.max(
                                newEndMins -
                                  prev.newStartMinutes,
                                15
                              );

                            return {
                              ...prev,
                              duration:
                                newDuration,
                            };
                          });
                        }
                      }}
                      className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  {FESTIVALS[newDate] && (
                    <div className="mb-5 p-4 rounded-xl bg-amber-50 border border-amber-200">
                      <p className="text-sm font-bold text-amber-800">
                        🎉 {FESTIVALS[newDate]}
                      </p>

                      <p className="text-xs text-amber-700 mt-1">
                        Clinic can still operate on this
                        festival. Appointment scheduling is
                        allowed.
                      </p>
                    </div>
                  )}

                  <div className="p-4 rounded-xl bg-blue-50 border border-blue-100 mb-6">
                    <p className="text-xs font-bold text-blue-800">
                      ⏰ Flexible Scheduling
                    </p>

                    <p className="text-xs text-blue-700 mt-1 leading-relaxed">
                      You can select any date and any
                      minute between 9:00 AM and 6:00 PM.
                    </p>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={closePanel}
                      className="flex-1 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-sm font-bold text-slate-700"
                    >
                      Cancel
                    </button>

                    <button
                      onClick={confirmReschedule}
                      className="flex-1 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-md shadow-blue-200"
                    >
                      Confirm Reschedule
                    </button>
                  </div>
                </>
              );
            })()}
          </aside>
        </div>
      )}

      {toast && (
        <div className="fixed top-[95px] right-6 z-[200] w-[380px]">
          <div
            className={`bg-white rounded-2xl border shadow-2xl p-4 flex gap-3 ${
              toast.type === 'success'
                ? 'border-emerald-200'
                : 'border-red-200'
            }`}
          >
            <div
              className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center font-bold ${
                toast.type === 'success'
                  ? 'bg-emerald-100 text-emerald-600'
                  : 'bg-red-100 text-red-600'
              }`}
            >
              {toast.type === 'success' ? '✓' : '!'}
            </div>

            <div className="flex-1">
              <p className="text-sm font-bold text-slate-900">
                {toast.title}
              </p>

              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                {toast.message}
              </p>
            </div>

            <button
              onClick={() => setToast(null)}
              className="text-slate-400 hover:text-slate-700"
            >
              ×
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default DoctorCalendarPage;