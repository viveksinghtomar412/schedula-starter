"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  Bell,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Edit3,
  Filter,
  Grid2X2,
  List,
  Menu,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Stethoscope,
  Trash2,
  UserRound,
  Video,
  X,
  MapPin,
  MoreVertical,
  CalendarPlus,
} from "lucide-react";

/* =========================================================
   TYPES
========================================================= */

type CalendarView = "Day" | "Week" | "Month" | "Schedule";

type EventStatus =
  | "Confirmed"
  | "Pending"
  | "Rescheduling"
  | "Cancelled"
  | "Completed";

type AppointmentType =
  | "Consultation"
  | "Follow-up"
  | "Check-up"
  | "Video Call";

interface CalendarEvent {
  id: string;
  title: string;
  patientName: string;
  patientEmail?: string;
  date: string;
  startTime: string;
  endTime: string;
  type: AppointmentType;
  status: EventStatus;
  location?: string;
  notes?: string;
}

/* =========================================================
   CONSTANTS
========================================================= */

const STORAGE_KEY = "medicare_calendar_events";

const HOURS = Array.from({ length: 10 }, (_, i) => i + 9);

const STATUS_OPTIONS: EventStatus[] = [
  "Confirmed",
  "Pending",
  "Rescheduling",
  "Cancelled",
  "Completed",
];

const TYPE_OPTIONS: AppointmentType[] = [
  "Consultation",
  "Follow-up",
  "Check-up",
  "Video Call",
];

/* =========================================================
   DATE HELPERS
========================================================= */

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function formatDateKey(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}`;
}

function parseDateKey(value: string) {
  const [year, month, day] = value.split("-").map(Number);

  return new Date(year, month - 1, day);
}

function formatDisplayDate(date: Date) {
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function formatLongDate(date: Date) {
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function formatMonthYear(date: Date) {
  return date.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
}

function isSameDate(a: Date, b: Date) {
  return formatDateKey(a) === formatDateKey(b);
}

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function startOfWeek(date: Date) {
  const next = new Date(date);
  const day = next.getDay();
  next.setDate(next.getDate() - day);
  next.setHours(0, 0, 0, 0);
  return next;
}

function getDaysInMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
}

function minutesFromTime(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function timeFromMinutes(minutes: number) {
  const safe = Math.max(0, Math.min(1439, minutes));
  const hours = Math.floor(safe / 60);
  const mins = safe % 60;

  return `${pad(hours)}:${pad(mins)}`;
}

function formatTime(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  const suffix = hours >= 12 ? "PM" : "AM";
  const hour = hours % 12 || 12;

  return `${hour}:${pad(minutes)} ${suffix}`;
}

function durationInMinutes(start: string, end: string) {
  return minutesFromTime(end) - minutesFromTime(start);
}

function getWeekDates(date: Date) {
  const start = startOfWeek(date);

  return Array.from({ length: 7 }, (_, index) =>
    addDays(start, index)
  );
}

/* =========================================================
   EVENT HELPERS
========================================================= */

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function hasConflict(
  events: CalendarEvent[],
  candidate: CalendarEvent,
  ignoreId?: string
) {
  if (candidate.status === "Cancelled") return false;

  const candidateStart = minutesFromTime(candidate.startTime);
  const candidateEnd = minutesFromTime(candidate.endTime);

  return events.some((event) => {
    if (event.id === ignoreId) return false;
    if (event.date !== candidate.date) return false;
    if (event.status === "Cancelled") return false;

    const eventStart = minutesFromTime(event.startTime);
    const eventEnd = minutesFromTime(event.endTime);

    return (
      candidateStart < eventEnd &&
      candidateEnd > eventStart
    );
  });
}

function validateTimeRange(start: string, end: string) {
  const startMinutes = minutesFromTime(start);
  const endMinutes = minutesFromTime(end);

  return (
    startMinutes >= 9 * 60 &&
    endMinutes <= 18 * 60 &&
    endMinutes > startMinutes
  );
}

/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function DoctorCalendarPage() {
  const today = new Date();

  const [currentDate, setCurrentDate] = useState(today);
  const [selectedDate, setSelectedDate] = useState(today);

  const [view, setView] = useState<CalendarView>("Week");

  const [events, setEvents] = useState<CalendarEvent[]>([]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | EventStatus>(
    "All"
  );

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const [selectedEvent, setSelectedEvent] =
    useState<CalendarEvent | null>(null);

  const [editingEvent, setEditingEvent] =
    useState<CalendarEvent | null>(null);

  const [rescheduleDraft, setRescheduleDraft] =
    useState<CalendarEvent | null>(null);

  const [draggedEvent, setDraggedEvent] =
    useState<CalendarEvent | null>(null);

  const [form, setForm] = useState<CalendarEvent>({
    id: "",
    title: "",
    patientName: "",
    patientEmail: "",
    date: formatDateKey(today),
    startTime: "09:00",
    endTime: "09:30",
    type: "Consultation",
    status: "Pending",
    location: "",
    notes: "",
  });

  /* =========================================================
     LOAD / SAVE
  ========================================================= */

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (saved) {
        const parsed = JSON.parse(saved);

        if (Array.isArray(parsed)) {
          setEvents(parsed);
        }
      }
    } catch (error) {
      console.error("Failed to load calendar events:", error);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
    } catch (error) {
      console.error("Failed to save calendar events:", error);
    }
  }, [events]);

  /* =========================================================
     FILTERED EVENTS
  ========================================================= */

  const filteredEvents = useMemo(() => {
    const query = search.trim().toLowerCase();

    return events.filter((event) => {
      const matchesSearch =
        !query ||
        event.patientName.toLowerCase().includes(query) ||
        event.title.toLowerCase().includes(query) ||
        event.type.toLowerCase().includes(query) ||
        event.location?.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "All" ||
        event.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [events, search, statusFilter]);

  /* =========================================================
     STATS
  ========================================================= */

  const todayKey = formatDateKey(today);

  const todayEvents = events.filter(
    (event) => event.date === todayKey
  );

  const upcomingEvents = events.filter(
    (event) =>
      event.date >= todayKey &&
      event.status !== "Cancelled" &&
      event.status !== "Completed"
  );

  const completedEvents = events.filter(
    (event) => event.status === "Completed"
  );

  const pendingEvents = events.filter(
    (event) => event.status === "Pending"
  );

  /* =========================================================
     FORM
  ========================================================= */

  function resetForm(date = selectedDate) {
    setForm({
      id: "",
      title: "Patient Appointment",
      patientName: "",
      patientEmail: "",
      date: formatDateKey(date),
      startTime: "09:00",
      endTime: "09:30",
      type: "Consultation",
      status: "Pending",
      location: "",
      notes: "",
    });
  }

  function openCreateModal(date = selectedDate, time = "09:00") {
    const start = minutesFromTime(time);
    const end = Math.min(start + 30, 18 * 60);

    resetForm(date);

    setForm((prev) => ({
      ...prev,
      date: formatDateKey(date),
      startTime: timeFromMinutes(start),
      endTime: timeFromMinutes(end),
    }));

    setShowCreateModal(true);
  }

  function openEditModal(event: CalendarEvent) {
    setEditingEvent(event);
    setForm(event);
    setShowDetailsModal(false);
    setShowCreateModal(true);
  }

  /* =========================================================
     CREATE
  ========================================================= */

  function handleCreate() {
    if (!form.patientName.trim()) {
      alert("Please enter patient name.");
      return;
    }

    if (!validateTimeRange(form.startTime, form.endTime)) {
      alert("Appointment time must be between 9:00 AM and 6:00 PM.");
      return;
    }

    if (hasConflict(events, form, editingEvent?.id)) {
      alert("This time slot is already booked.");
      return;
    }

    if (editingEvent) {
      setEvents((prev) =>
        prev.map((event) =>
          event.id === editingEvent.id
            ? { ...form, id: editingEvent.id }
            : event
        )
      );
    } else {
      const newEvent: CalendarEvent = {
        ...form,
        id: createId(),
      };

      setEvents((prev) => [...prev, newEvent]);
    }

    setShowCreateModal(false);
    setEditingEvent(null);
    resetForm();
  }

  /* =========================================================
     DELETE
  ========================================================= */

  function requestDelete(event: CalendarEvent) {
    setSelectedEvent(event);
    setShowDeleteModal(true);
  }

  function confirmDelete() {
    if (!selectedEvent) return;

    setEvents((prev) =>
      prev.filter((event) => event.id !== selectedEvent.id)
    );

    setShowDeleteModal(false);
    setShowDetailsModal(false);
    setSelectedEvent(null);
  }

  /* =========================================================
     STATUS
  ========================================================= */

  function updateStatus(
    event: CalendarEvent,
    status: EventStatus
  ) {
    setEvents((prev) =>
      prev.map((item) =>
        item.id === event.id
          ? { ...item, status }
          : item
      )
    );

    setSelectedEvent((prev) =>
      prev ? { ...prev, status } : prev
    );
  }

  /* =========================================================
     DRAG RESCHEDULE
  ========================================================= */

  function handleDragStart(event: CalendarEvent) {
    setDraggedEvent(event);
  }

  function handleDrop(date: Date, hour: number) {
    if (!draggedEvent) return;

    const newStart = `${pad(hour)}:00`;

    const duration =
      durationInMinutes(
        draggedEvent.startTime,
        draggedEvent.endTime
      ) || 30;

    const newEnd = timeFromMinutes(
      hour * 60 + duration
    );

    const draft: CalendarEvent = {
      ...draggedEvent,
      date: formatDateKey(date),
      startTime: newStart,
      endTime: newEnd,
      status: "Rescheduling",
    };

    if (!validateTimeRange(draft.startTime, draft.endTime)) {
      alert("Appointment must remain between 9:00 AM and 6:00 PM.");
      setDraggedEvent(null);
      return;
    }

    if (hasConflict(events, draft, draggedEvent.id)) {
      alert("This time slot is already booked.");
      setDraggedEvent(null);
      return;
    }

    setRescheduleDraft(draft);
    setShowRescheduleModal(true);
    setDraggedEvent(null);
  }

  function confirmReschedule() {
    if (!rescheduleDraft) return;

    setEvents((prev) =>
      prev.map((event) =>
        event.id === rescheduleDraft.id
          ? {
              ...rescheduleDraft,
              status: "Confirmed",
            }
          : event
      )
    );

    setShowRescheduleModal(false);
    setRescheduleDraft(null);
  }

  /* =========================================================
     NAVIGATION
  ========================================================= */

  function goToday() {
    const now = new Date();

    setCurrentDate(now);
    setSelectedDate(now);
  }

  function previousPeriod() {
    const next = new Date(currentDate);

    if (view === "Day") {
      next.setDate(next.getDate() - 1);
    } else if (view === "Week") {
      next.setDate(next.getDate() - 7);
    } else {
      next.setMonth(next.getMonth() - 1);
    }

    setCurrentDate(next);
  }

  function nextPeriod() {
    const next = new Date(currentDate);

    if (view === "Day") {
      next.setDate(next.getDate() + 1);
    } else if (view === "Week") {
      next.setDate(next.getDate() + 7);
    } else {
      next.setMonth(next.getMonth() + 1);
    }

    setCurrentDate(next);
  }

  /* =========================================================
     EVENT CLICK
  ========================================================= */

  function openDetails(event: CalendarEvent) {
    setSelectedEvent(event);
    setShowDetailsModal(true);
  }

  /* =========================================================
     EVENT STYLE
  ========================================================= */

  function getEventClasses(status: EventStatus) {
    switch (status) {
      case "Confirmed":
        return "border-blue-200 bg-blue-50 text-blue-800";

      case "Pending":
        return "border-indigo-200 bg-indigo-50 text-indigo-800";

      case "Rescheduling":
        return "border-purple-200 bg-purple-50 text-purple-800";

      case "Cancelled":
        return "border-red-200 bg-red-50 text-red-700";

      case "Completed":
        return "border-slate-200 bg-slate-100 text-slate-700";

      default:
        return "border-blue-200 bg-blue-50 text-blue-800";
    }
  }

  /* =========================================================
     MINI MONTH
  ========================================================= */

  const miniMonthDays = useMemo(() => {
    const firstDay = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      1
    );

    const start = new Date(firstDay);
    start.setDate(firstDay.getDate() - firstDay.getDay());

    return Array.from({ length: 42 }, (_, index) =>
      addDays(start, index)
    );
  }, [currentDate]);

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* =====================================================
          SIDEBAR
      ===================================================== */}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 transform border-r border-blue-100 bg-gradient-to-b from-blue-700 via-blue-700 to-blue-800 text-white shadow-xl transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-full flex-col">
          {/* Logo */}

          <div className="flex h-20 items-center gap-3 border-b border-blue-500/30 px-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-blue-700 shadow-lg">
              <Stethoscope size={24} />
            </div>

            <div>
              <h1 className="text-lg font-bold tracking-tight">
                Schedula
              </h1>

              <p className="text-xs text-blue-100">
                Doctor Portal
              </p>
            </div>
          </div>

          {/* Doctor */}

          <div className="mx-4 mt-5 rounded-2xl bg-white/10 p-4 backdrop-blur">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-blue-700">
                <UserRound size={21} />
              </div>

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">
                  Doctor
                </p>

                <p className="truncate text-xs text-blue-100">
                  Medical Specialist
                </p>
              </div>
            </div>
          </div>

          {/* Navigation */}

          <nav className="mt-6 flex-1 space-y-1 px-3">
            <SidebarItem
              href="/doctor/dashboard"
              icon={<Activity size={19} />}
              label="Dashboard"
            />

            <SidebarItem
              href="/doctor/dashboard/appointments"
              icon={<CalendarDays size={19} />}
              label="Appointments"
            />

            <SidebarItem
              href="/doctor/dashboard/patients"
              icon={<UserRound size={19} />}
              label="Patients"
            />

            <SidebarItem
              href="/doctor/dashboard/availability"
              icon={<Clock3 size={19} />}
              label="Availability"
            />

            <SidebarItem
              href="/doctor/dashboard/prescriptions"
              icon={<List size={19} />}
              label="Prescriptions"
            />

            <SidebarItem
              href="/doctor/dashboard/calendar"
              icon={<CalendarDays size={19} />}
              label="Calendar"
              active
            />

            <SidebarItem
              href="/doctor/dashboard/profile"
              icon={<Settings size={19} />}
              label="Profile"
            />
          </nav>

          {/* Bottom */}

          <div className="border-t border-blue-500/30 p-4">
            <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 p-4">
              <div className="mb-2 flex items-center gap-2">
                <CheckCircle2 size={18} />
                <span className="text-sm font-semibold">
                  Calendar Ready
                </span>
              </div>

              <p className="text-xs leading-5 text-blue-50">
                Manage appointments, schedules and
                rescheduling from one place.
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Overlay */}

      {sidebarOpen && (
        <button
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
        />
      )}

      {/* =====================================================
          MAIN
      ===================================================== */}

      <main className="lg:pl-72">
        {/* Header */}

        <header className="sticky top-0 z-30 border-b border-blue-100 bg-white/95 backdrop-blur">
          <div className="flex h-20 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen(true)}
                className="rounded-xl p-2 text-slate-600 hover:bg-blue-50 lg:hidden"
              >
                <Menu size={23} />
              </button>

              <div>
                <div className="flex items-center gap-2">
                  <CalendarDays
                    size={23}
                    className="text-blue-600"
                  />

                  <h2 className="text-xl font-bold text-slate-900">
                    Calendar
                  </h2>
                </div>

                <p className="mt-0.5 hidden text-sm text-slate-500 sm:block">
                  Manage your appointments and schedule
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button className="relative rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 shadow-sm hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600">
                <Bell size={19} />

                {pendingEvents.length > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-purple-600 px-1 text-[9px] font-bold text-white">
                    {pendingEvents.length}
                  </span>
                )}
              </button>

              <button className="hidden rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 shadow-sm hover:bg-blue-50 sm:block">
                <Settings size={19} />
              </button>
            </div>
          </div>
        </header>

        <div className="space-y-6 p-4 sm:p-6 lg:p-8">
          {/* =================================================
              TITLE + CREATE
          ================================================= */}

          <section className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Appointment Calendar
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Organize your day, week and upcoming appointments.
              </p>
            </div>

            <button
              onClick={() => openCreateModal(selectedDate)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
            >
              <Plus size={19} />
              New Appointment
            </button>
          </section>

          {/* =================================================
              STATS
          ================================================= */}

          <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard
              label="Today"
              value={todayEvents.length}
              icon={<CalendarDays size={20} />}
              color="blue"
            />

            <StatCard
              label="Upcoming"
              value={upcomingEvents.length}
              icon={<Clock3 size={20} />}
              color="indigo"
            />

            <StatCard
              label="Pending"
              value={pendingEvents.length}
              icon={<RefreshCw size={20} />}
              color="purple"
            />

            <StatCard
              label="Completed"
              value={completedEvents.length}
              icon={<CheckCircle2 size={20} />}
              color="slate"
            />
          </section>

          {/* =================================================
              TOOLBAR
          ================================================= */}

          <section className="rounded-2xl border border-blue-100 bg-white p-4 shadow-sm">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
              <div className="flex flex-1 flex-col gap-3 sm:flex-row">
                {/* Search */}

                <div className="relative flex-1 xl:max-w-md">
                  <Search
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search patient or appointment..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50"
                  />
                </div>

                {/* Filter */}

                <div className="relative">
                  <Filter
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <select
                    value={statusFilter}
                    onChange={(e) =>
                      setStatusFilter(
                        e.target.value as "All" | EventStatus
                      )
                    }
                    className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-9 text-sm outline-none focus:border-blue-400 focus:bg-white sm:w-48"
                  >
                    <option value="All">All Status</option>

                    {STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* View switch */}

              <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
                {(
                  [
                    ["Day", CalendarDays],
                    ["Week", Grid2X2],
                    ["Month", CalendarDays],
                    ["Schedule", List],
                  ] as const
                ).map(([label, Icon]) => (
                  <button
                    key={label}
                    onClick={() =>
                      setView(label as CalendarView)
                    }
                    className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition sm:flex-none ${
                      view === label
                        ? "bg-white text-blue-700 shadow-sm"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    <Icon size={15} />
                    <span className="hidden sm:inline">
                      {label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* =================================================
              CALENDAR AREA
          ================================================= */}

          <section className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">
            {/* Calendar top */}

            <div className="flex flex-col gap-4 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <button
                  onClick={goToday}
                  className="rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                >
                  Today
                </button>

                <button
                  onClick={previousPeriod}
                  className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-600"
                >
                  <ChevronLeft size={19} />
                </button>

                <button
                  onClick={nextPeriod}
                  className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-600"
                >
                  <ChevronRight size={19} />
                </button>

                <h3 className="ml-1 text-base font-bold text-slate-800 sm:text-lg">
                  {view === "Day"
                    ? formatLongDate(currentDate)
                    : formatMonthYear(currentDate)}
                </h3>
              </div>

              <div className="text-xs text-slate-500">
                {filteredEvents.length} appointment
                {filteredEvents.length !== 1 ? "s" : ""}
              </div>
            </div>

            {/* Calendar content */}

            {view === "Day" && (
              <DayView
                date={currentDate}
                events={filteredEvents}
                onEventClick={openDetails}
                onCreate={openCreateModal}
                onDrop={handleDrop}
                onDragStart={handleDragStart}
              />
            )}

            {view === "Week" && (
              <WeekView
                date={currentDate}
                events={filteredEvents}
                onEventClick={openDetails}
                onCreate={openCreateModal}
                onDrop={handleDrop}
                onDragStart={handleDragStart}
              />
            )}

            {view === "Month" && (
              <MonthView
                date={currentDate}
                events={filteredEvents}
                onEventClick={openDetails}
                onCreate={openCreateModal}
              />
            )}

            {view === "Schedule" && (
              <ScheduleView
                date={currentDate}
                events={filteredEvents}
                onEventClick={openDetails}
                onCreate={openCreateModal}
              />
            )}
          </section>

          {/* =================================================
              MINI MONTH
          ================================================= */}

          <section className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900">
                  Quick Calendar
                </h3>

                <p className="text-xs text-slate-500">
                  Select a date to quickly view or create
                </p>
              </div>

              <CalendarPlus
                size={20}
                className="text-blue-600"
              />
            </div>

            <div className="mb-3 flex items-center justify-between">
              <button
                onClick={() => {
                  const d = new Date(currentDate);
                  d.setMonth(d.getMonth() - 1);
                  setCurrentDate(d);
                }}
                className="rounded-lg p-2 hover:bg-blue-50"
              >
                <ChevronLeft size={17} />
              </button>

              <span className="text-sm font-semibold">
                {formatMonthYear(currentDate)}
              </span>

              <button
                onClick={() => {
                  const d = new Date(currentDate);
                  d.setMonth(d.getMonth() + 1);
                  setCurrentDate(d);
                }}
                className="rounded-lg p-2 hover:bg-blue-50"
              >
                <ChevronRight size={17} />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center">
              {["S", "M", "T", "W", "T", "F", "S"].map(
                (day, index) => (
                  <div
                    key={`${day}-${index}`}
                    className="py-2 text-[11px] font-bold text-slate-400"
                  >
                    {day}
                  </div>
                )
              )}

              {miniMonthDays.map((date) => {
                const active =
                  date.getMonth() === currentDate.getMonth();

                const selected = isSameDate(
                  date,
                  selectedDate
                );

                const hasEvents = events.some(
                  (event) =>
                    event.date === formatDateKey(date)
                );

                return (
                  <button
                    key={date.toISOString()}
                    onClick={() => {
                      setSelectedDate(date);
                      setCurrentDate(date);
                    }}
                    className={`relative rounded-lg py-2 text-xs transition ${
                      !active
                        ? "text-slate-300"
                        : selected
                        ? "bg-blue-600 font-bold text-white"
                        : isSameDate(date, today)
                        ? "bg-blue-50 font-bold text-blue-700"
                        : "text-slate-700 hover:bg-blue-50"
                    }`}
                  >
                    {date.getDate()}

                    {hasEvents && (
                      <span
                        className={`absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full ${
                          selected
                            ? "bg-white"
                            : "bg-purple-500"
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </main>

      {/* =====================================================
          CREATE / EDIT MODAL
      ===================================================== */}

      {showCreateModal && (
        <Modal
          title={editingEvent ? "Edit Appointment" : "New Appointment"}
          onClose={() => {
            setShowCreateModal(false);
            setEditingEvent(null);
          }}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Patient Name">
              <input
                value={form.patientName}
                onChange={(e) =>
                  setForm({
                    ...form,
                    patientName: e.target.value,
                  })
                }
                placeholder="Enter patient name"
                className="input"
              />
            </FormField>

            <FormField label="Patient Email">
              <input
                type="email"
                value={form.patientEmail}
                onChange={(e) =>
                  setForm({
                    ...form,
                    patientEmail: e.target.value,
                  })
                }
                placeholder="patient@email.com"
                className="input"
              />
            </FormField>

            <FormField label="Appointment Title">
              <input
                value={form.title}
                onChange={(e) =>
                  setForm({
                    ...form,
                    title: e.target.value,
                  })
                }
                className="input"
              />
            </FormField>

            <FormField label="Appointment Type">
              <select
                value={form.type}
                onChange={(e) =>
                  setForm({
                    ...form,
                    type: e.target.value as AppointmentType,
                  })
                }
                className="input"
              >
                {TYPE_OPTIONS.map((type) => (
                  <option key={type}>{type}</option>
                ))}
              </select>
            </FormField>

            <FormField label="Date">
              <input
                type="date"
                value={form.date}
                onChange={(e) =>
                  setForm({
                    ...form,
                    date: e.target.value,
                  })
                }
                className="input"
              />
            </FormField>

            <FormField label="Status">
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({
                    ...form,
                    status: e.target.value as EventStatus,
                  })
                }
                className="input"
              >
                {STATUS_OPTIONS.map((status) => (
                  <option key={status}>{status}</option>
                ))}
              </select>
            </FormField>

            <FormField label="Start Time">
              <input
                type="time"
                min="09:00"
                max="18:00"
                value={form.startTime}
                onChange={(e) =>
                  setForm({
                    ...form,
                    startTime: e.target.value,
                  })
                }
                className="input"
              />
            </FormField>

            <FormField label="End Time">
              <input
                type="time"
                min="09:00"
                max="18:00"
                value={form.endTime}
                onChange={(e) =>
                  setForm({
                    ...form,
                    endTime: e.target.value,
                  })
                }
                className="input"
              />
            </FormField>

            <FormField label="Location">
              <input
                value={form.location}
                onChange={(e) =>
                  setForm({
                    ...form,
                    location: e.target.value,
                  })
                }
                placeholder="Clinic / Online"
                className="input"
              />
            </FormField>

            <div className="sm:col-span-2">
              <FormField label="Notes">
                <textarea
                  rows={3}
                  value={form.notes}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      notes: e.target.value,
                    })
                  }
                  placeholder="Appointment notes..."
                  className="input resize-none"
                />
              </FormField>
            </div>
          </div>

          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              onClick={() => {
                setShowCreateModal(false);
                setEditingEvent(null);
              }}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              onClick={handleCreate}
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700"
            >
              {editingEvent
                ? "Save Changes"
                : "Create Appointment"}
            </button>
          </div>
        </Modal>
      )}

      {/* =====================================================
          DETAILS MODAL
      ===================================================== */}

      {showDetailsModal && selectedEvent && (
        <Modal
          title="Appointment Details"
          onClose={() => setShowDetailsModal(false)}
        >
          <div className="space-y-5">
            <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-blue-700 p-5 text-white">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-blue-100">
                    {selectedEvent.type}
                  </p>

                  <h3 className="mt-1 text-xl font-bold">
                    {selectedEvent.patientName}
                  </h3>

                  <p className="mt-1 text-sm text-blue-100">
                    {selectedEvent.title}
                  </p>
                </div>

                <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
                  {selectedEvent.status}
                </span>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <DetailItem
                icon={<CalendarDays size={17} />}
                label="Date"
                value={formatLongDate(
                  parseDateKey(selectedEvent.date)
                )}
              />

              <DetailItem
                icon={<Clock3 size={17} />}
                label="Time"
                value={`${formatTime(
                  selectedEvent.startTime
                )} - ${formatTime(selectedEvent.endTime)}`}
              />

              {selectedEvent.location && (
                <DetailItem
                  icon={<MapPin size={17} />}
                  label="Location"
                  value={selectedEvent.location}
                />
              )}

              {selectedEvent.patientEmail && (
                <DetailItem
                  icon={<UserRound size={17} />}
                  label="Email"
                  value={selectedEvent.patientEmail}
                />
              )}
            </div>

            {selectedEvent.notes && (
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Notes
                </p>

                <p className="text-sm leading-6 text-slate-600">
                  {selectedEvent.notes}
                </p>
              </div>
            )}

            <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-4">
              {selectedEvent.status !== "Confirmed" &&
                selectedEvent.status !== "Cancelled" &&
                selectedEvent.status !== "Completed" && (
                  <button
                    onClick={() =>
                      updateStatus(
                        selectedEvent,
                        "Confirmed"
                      )
                    }
                    className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Check size={16} />
                      Confirm
                    </span>
                  </button>
                )}

              {selectedEvent.status !== "Completed" &&
                selectedEvent.status !== "Cancelled" && (
                  <button
                    onClick={() =>
                      updateStatus(
                        selectedEvent,
                        "Completed"
                      )
                    }
                    className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
                  >
                    <CheckCircle2 size={16} />
                  </button>
                )}

              {selectedEvent.status !== "Cancelled" && (
                <button
                  onClick={() =>
                    updateStatus(
                      selectedEvent,
                      "Cancelled"
                    )
                  }
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-100"
                >
                  Cancel
                </button>
              )}

              <button
                onClick={() => openEditModal(selectedEvent)}
                className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-700 hover:bg-blue-100"
              >
                <span className="inline-flex items-center gap-2">
                  <Edit3 size={16} />
                  Edit
                </span>
              </button>

              <button
                onClick={() => requestDelete(selectedEvent)}
                className="ml-auto rounded-xl border border-red-200 p-2.5 text-red-500 hover:bg-red-50"
              >
                <Trash2 size={17} />
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* =====================================================
          RESCHEDULE MODAL
      ===================================================== */}

      {showRescheduleModal && rescheduleDraft && (
        <Modal
          title="Confirm Reschedule"
          onClose={() => {
            setShowRescheduleModal(false);
            setRescheduleDraft(null);
          }}
        >
          <div className="space-y-5">
            <div className="rounded-2xl border border-purple-100 bg-purple-50 p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-600 text-white">
                  <RefreshCw size={20} />
                </div>

                <div>
                  <p className="text-sm font-bold text-purple-900">
                    Reschedule appointment
                  </p>

                  <p className="text-xs text-purple-700">
                    Review the new time before confirming.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 p-4">
                <p className="text-xs text-slate-400">
                  New Date
                </p>

                <p className="mt-1 font-semibold">
                  {formatLongDate(
                    parseDateKey(rescheduleDraft.date)
                  )}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 p-4">
                <p className="text-xs text-slate-400">
                  New Time
                </p>

                <p className="mt-1 font-semibold">
                  {formatTime(
                    rescheduleDraft.startTime
                  )}{" "}
                  -{" "}
                  {formatTime(
                    rescheduleDraft.endTime
                  )}
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowRescheduleModal(false);
                  setRescheduleDraft(null);
                }}
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                onClick={confirmReschedule}
                className="rounded-xl bg-purple-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-purple-700"
              >
                Confirm Reschedule
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* =====================================================
          DELETE MODAL
      ===================================================== */}

      {showDeleteModal && selectedEvent && (
        <Modal
          title="Delete Appointment"
          onClose={() => setShowDeleteModal(false)}
        >
          <div className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
              <Trash2 size={25} />
            </div>

            <h3 className="mt-4 text-lg font-bold text-slate-900">
              Delete this appointment?
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
              This will permanently remove the appointment
              from this calendar.
            </p>

            <div className="mt-6 flex justify-center gap-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600"
              >
                Keep
              </button>

              <button
                onClick={confirmDelete}
                className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* =====================================================
          GLOBAL INPUT STYLE
      ===================================================== */}

      <style jsx global>{`
        .input {
          width: 100%;
          border-radius: 0.75rem;
          border: 1px solid #e2e8f0;
          background: #f8fafc;
          padding: 0.65rem 0.85rem;
          font-size: 0.875rem;
          outline: none;
          transition: all 0.2s;
        }

        .input:focus {
          border-color: #60a5fa;
          background: white;
          box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.08);
        }
      `}</style>
    </div>
  );
}

/* =========================================================
   SIDEBAR ITEM
========================================================= */

function SidebarItem({
  href,
  icon,
  label,
  active = false,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
        active
          ? "bg-white text-blue-700 shadow-lg shadow-blue-900/10"
          : "text-blue-50 hover:bg-white/10 hover:text-white"
      }`}
    >
      {icon}
      <span>{label}</span>

      {active && (
        <span className="ml-auto h-2 w-2 rounded-full bg-purple-500" />
      )}
    </Link>
  );
}

/* =========================================================
   STAT CARD
========================================================= */

function StatCard({
  label,
  value,
  icon,
  color,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  color: "blue" | "indigo" | "purple" | "slate";
}) {
  const classes = {
    blue: "bg-blue-50 text-blue-600",
    indigo: "bg-indigo-50 text-indigo-600",
    purple: "bg-purple-50 text-purple-600",
    slate: "bg-slate-100 text-slate-600",
  };

  return (
    <div className="rounded-2xl border border-blue-100 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500">
            {label}
          </p>

          <p className="mt-2 text-2xl font-bold text-slate-900">
            {value}
          </p>
        </div>

        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${classes[color]}`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   FORM FIELD
========================================================= */

function FormField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-slate-600">
        {label}
      </span>

      {children}
    </label>
  );
}

/* =========================================================
   DETAIL ITEM
========================================================= */

function DetailItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
      <div className="flex items-center gap-2 text-blue-600">
        {icon}

        <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
          {label}
        </span>
      </div>

      <p className="mt-1 text-sm font-semibold text-slate-700">
        {value}
      </p>
    </div>
  );
}

/* =========================================================
   MODAL
========================================================= */

function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4">
          <h2 className="font-bold text-slate-900">
            {title}
          </h2>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={19} />
          </button>
        </div>

        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

/* =========================================================
   EVENT CARD
========================================================= */

function EventCard({
  event,
  onClick,
  onDragStart,
}: {
  event: CalendarEvent;
  onClick: () => void;
  onDragStart: () => void;
}) {
  return (
    <button
      draggable
      onDragStart={onDragStart}
      onClick={onClick}
      className={`group w-full rounded-xl border p-2 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${getEventColor(
        event.status
      )}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-xs font-bold">
            {event.patientName}
          </p>

          <p className="mt-0.5 truncate text-[11px] opacity-75">
            {formatTime(event.startTime)} -{" "}
            {formatTime(event.endTime)}
          </p>
        </div>

        {event.type === "Video Call" && (
          <Video size={14} />
        )}
      </div>

      <p className="mt-1 truncate text-[10px] opacity-70">
        {event.type}
      </p>
    </button>
  );
}

function getEventColor(status: EventStatus) {
  switch (status) {
    case "Confirmed":
      return "border-blue-200 bg-blue-50 text-blue-800";

    case "Pending":
      return "border-indigo-200 bg-indigo-50 text-indigo-800";

    case "Rescheduling":
      return "border-purple-200 bg-purple-50 text-purple-800";

    case "Cancelled":
      return "border-red-200 bg-red-50 text-red-700";

    case "Completed":
      return "border-slate-200 bg-slate-100 text-slate-700";

    default:
      return "border-blue-200 bg-blue-50 text-blue-800";
  }
}

/* =========================================================
   DAY VIEW
========================================================= */

function DayView({
  date,
  events,
  onEventClick,
  onCreate,
  onDrop,
  onDragStart,
}: {
  date: Date;
  events: CalendarEvent[];
  onEventClick: (event: CalendarEvent) => void;
  onCreate: (date: Date, time?: string) => void;
  onDrop: (date: Date, hour: number) => void;
  onDragStart: (event: CalendarEvent) => void;
}) {
  const dateKey = formatDateKey(date);

  const dayEvents = events.filter(
    (event) => event.date === dateKey
  );

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[720px]">
        <div className="grid grid-cols-[80px_1fr] border-b border-slate-100">
          <div className="border-r border-slate-100" />

          <div className="p-4 text-center">
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              {date.toLocaleDateString("en-US", {
                weekday: "long",
              })}
            </div>

            <div className="mt-1 text-2xl font-bold text-blue-600">
              {date.getDate()}
            </div>
          </div>
        </div>

        {HOURS.map((hour) => {
          const hourEvents = dayEvents.filter(
            (event) =>
              Math.floor(
                minutesFromTime(event.startTime) / 60
              ) === hour
          );

          return (
            <div
              key={hour}
              className="grid min-h-[88px] grid-cols-[80px_1fr] border-b border-slate-100"
            >
              <div className="border-r border-slate-100 px-3 pt-3 text-right text-xs font-medium text-slate-400">
                {formatTime(`${pad(hour)}:00`)}
              </div>

              <div
                onDoubleClick={() =>
                  onCreate(date, `${pad(hour)}:00`)
                }
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => onDrop(date, hour)}
                className="relative p-2 transition hover:bg-blue-50/40"
              >
                <div className="absolute left-0 right-0 top-1/2 border-t border-dashed border-slate-100" />

                <div className="relative space-y-2">
                  {hourEvents.map((event) => (
                    <EventCard
                      key={event.id}
                      event={event}
                      onClick={() => onEventClick(event)}
                      onDragStart={() => onDragStart(event)}
                    />
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* =========================================================
   WEEK VIEW
========================================================= */

function WeekView({
  date,
  events,
  onEventClick,
  onCreate,
  onDrop,
  onDragStart,
}: {
  date: Date;
  events: CalendarEvent[];
  onEventClick: (event: CalendarEvent) => void;
  onCreate: (date: Date, time?: string) => void;
  onDrop: (date: Date, hour: number) => void;
  onDragStart: (event: CalendarEvent) => void;
}) {
  const days = getWeekDates(date);

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[900px]">
        {/* Week headers */}

        <div className="grid grid-cols-[70px_repeat(7,minmax(0,1fr))] border-b border-slate-100">
          <div />

          {days.map((day) => {
            const active = isSameDate(day, date);
            const isToday = isSameDate(day, new Date());

            return (
              <button
                key={day.toISOString()}
                onClick={() => onCreate(day)}
                className="border-l border-slate-100 p-3 text-center hover:bg-blue-50"
              >
                <p className="text-[11px] font-semibold uppercase text-slate-400">
                  {day.toLocaleDateString("en-US", {
                    weekday: "short",
                  })}
                </p>

                <div
                  className={`mx-auto mt-1 flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold ${
                    isToday
                      ? "bg-blue-600 text-white"
                      : active
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-700"
                  }`}
                >
                  {day.getDate()}
                </div>
              </button>
            );
          })}
        </div>

        {/* Hours */}

        {HOURS.map((hour) => (
          <div
            key={hour}
            className="grid grid-cols-[70px_repeat(7,minmax(0,1fr))] border-b border-slate-100"
          >
            <div className="border-r border-slate-100 px-2 pt-3 text-right text-[10px] font-medium text-slate-400">
              {formatTime(`${pad(hour)}:00`)}
            </div>

            {days.map((day) => {
              const hourEvents = events.filter(
                (event) =>
                  event.date === formatDateKey(day) &&
                  Math.floor(
                    minutesFromTime(event.startTime) / 60
                  ) === hour
              );

              return (
                <div
                  key={`${formatDateKey(day)}-${hour}`}
                  onDoubleClick={() =>
                    onCreate(
                      day,
                      `${pad(hour)}:00`
                    )
                  }
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => onDrop(day, hour)}
                  className="min-h-[88px] border-l border-slate-100 p-1.5 transition hover:bg-blue-50/50"
                >
                  <div className="space-y-1.5">
                    {hourEvents.map((event) => (
                      <EventCard
                        key={event.id}
                        event={event}
                        onClick={() => onEventClick(event)}
                        onDragStart={() =>
                          onDragStart(event)
                        }
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

/* =========================================================
   MONTH VIEW
========================================================= */

function MonthView({
  date,
  events,
  onEventClick,
  onCreate,
}: {
  date: Date;
  events: CalendarEvent[];
  onEventClick: (event: CalendarEvent) => void;
  onCreate: (date: Date) => void;
}) {
  const first = new Date(
    date.getFullYear(),
    date.getMonth(),
    1
  );

  const start = new Date(first);
  start.setDate(first.getDate() - first.getDay());

  const days = Array.from({ length: 42 }, (_, index) =>
    addDays(start, index)
  );

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[900px]">
        <div className="grid grid-cols-7 border-b border-slate-100">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
            (day) => (
              <div
                key={day}
                className="border-r border-slate-100 px-3 py-3 text-center text-xs font-bold uppercase tracking-wide text-slate-400"
              >
                {day}
              </div>
            )
          )}
        </div>

        <div className="grid grid-cols-7">
          {days.map((day) => {
            const dayEvents = events.filter(
              (event) =>
                event.date === formatDateKey(day)
            );

            const currentMonth =
              day.getMonth() === date.getMonth();

            return (
              <div
                key={day.toISOString()}
                onDoubleClick={() => onCreate(day)}
                className={`min-h-[130px] border-b border-r border-slate-100 p-2 transition hover:bg-blue-50/40 ${
                  !currentMonth ? "bg-slate-50" : ""
                }`}
              >
                <div className="mb-2 flex items-center justify-between">
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                      isSameDate(day, new Date())
                        ? "bg-blue-600 text-white"
                        : currentMonth
                        ? "text-slate-700"
                        : "text-slate-300"
                    }`}
                  >
                    {day.getDate()}
                  </span>

                  <button
                    onClick={() => onCreate(day)}
                    className="rounded-md p-1 text-slate-300 hover:bg-blue-100 hover:text-blue-600"
                  >
                    <Plus size={14} />
                  </button>
                </div>

                <div className="space-y-1">
                  {dayEvents.slice(0, 4).map((event) => (
                    <button
                      key={event.id}
                      onClick={() => onEventClick(event)}
                      className={`w-full truncate rounded-md border px-2 py-1 text-left text-[10px] font-semibold ${getEventColor(
                        event.status
                      )}`}
                    >
                      {formatTime(event.startTime)}{" "}
                      {event.patientName}
                    </button>
                  ))}

                  {dayEvents.length > 4 && (
                    <p className="px-2 text-[10px] font-semibold text-blue-600">
                      +{dayEvents.length - 4} more
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   SCHEDULE VIEW
========================================================= */

function ScheduleView({
  date,
  events,
  onEventClick,
  onCreate,
}: {
  date: Date;
  events: CalendarEvent[];
  onEventClick: (event: CalendarEvent) => void;
  onCreate: (date: Date) => void;
}) {
  const sortedEvents = [...events].sort((a, b) => {
    if (a.date !== b.date) {
      return a.date.localeCompare(b.date);
    }

    return a.startTime.localeCompare(b.startTime);
  });

  if (sortedEvents.length === 0) {
    return (
      <div className="flex min-h-[420px] flex-col items-center justify-center px-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
          <CalendarDays size={30} />
        </div>

        <h3 className="mt-5 text-lg font-bold text-slate-900">
          No appointments found
        </h3>

        <p className="mt-1 max-w-sm text-sm text-slate-500">
          Create a new appointment or change your search/filter.
        </p>

        <button
          onClick={() => onCreate(date)}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Plus size={17} />
          Create Appointment
        </button>
      </div>
    );
  }

  return (
    <div className="divide-y divide-slate-100">
      {sortedEvents.map((event) => (
        <button
          key={event.id}
          onClick={() => onEventClick(event)}
          className="flex w-full flex-col gap-4 p-5 text-left transition hover:bg-blue-50/50 sm:flex-row sm:items-center"
        >
          <div className="w-28 shrink-0">
            <p className="text-xs font-bold uppercase tracking-wide text-blue-600">
              {formatDisplayDate(
                parseDateKey(event.date)
              )}
            </p>

            <p className="mt-1 text-sm font-semibold text-slate-700">
              {formatTime(event.startTime)}
            </p>
          </div>

          <div className="hidden h-12 w-px bg-slate-200 sm:block" />

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            {event.type === "Video Call" ? (
              <Video size={20} />
            ) : (
              <UserRound size={20} />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h4 className="truncate font-bold text-slate-900">
              {event.patientName}
            </h4>

            <p className="mt-0.5 text-sm text-slate-500">
              {event.title}
            </p>

            <div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-400">
              <span>
                {formatTime(event.startTime)} -{" "}
                {formatTime(event.endTime)}
              </span>

              {event.location && (
                <span>• {event.location}</span>
              )}
            </div>
          </div>

          <span
            className={`rounded-full border px-3 py-1 text-xs font-semibold ${getEventColor(
              event.status
            )}`}
          >
            {event.status}
          </span>

          <MoreVertical
            size={18}
            className="hidden text-slate-300 sm:block"
          />
        </button>
      ))}
    </div>
  );
}