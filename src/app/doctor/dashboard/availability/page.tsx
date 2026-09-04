
"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { useAuth } from "../../../../Context/AuthContext";
import { useAppointments } from "../../../../Context/AppointmentContext";

import {
  generateTimeSlots,
  timeToMinutes,
  formatTime,
} from "../../../../lib/date-utils";

import { DoctorAvailability } from "../../../../types/slot";

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const DURATIONS = [15, 30, 60];

type DayStatus = "available" | "busy" | "unavailable";

type DateControl = {
  status: DayStatus;
  note: string;
  startTime?: string;
  endTime?: string;
};

type DoctorSettings = {
  specialization: string;
  experience: string;
  consultationFee: string;
  languages: string;
  clinic: string;
  consultationType: "Online" | "In-person" | "Both";
  rating: string;
};

export default function DoctorAvailabilityPage() {
  const router = useRouter();
  const { currentUser } = useAuth();

  const {
    availability: contextAvailability,
    slots: contextSlots,
    setDoctorAvailability,
    addTimeSlot,
  } = useAppointments();

  const availability = Array.isArray(contextAvailability)
    ? contextAvailability
    : [];

  const slots = Array.isArray(contextSlots)
    ? contextSlots
    : [];

  const [selectedDay, setSelectedDay] =
    useState("Monday");

  const [startTime, setStartTime] =
    useState("09:00");

  const [endTime, setEndTime] =
    useState("18:00");

  const [slotDuration, setSlotDuration] =
    useState(30);

  const [message, setMessage] =
    useState("");

  const [error, setError] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const [liveStatus, setLiveStatus] =
    useState<DayStatus>("available");

  const [currentMonth, setCurrentMonth] =
    useState(new Date().getMonth());

  const [currentYear, setCurrentYear] =
    useState(new Date().getFullYear());

  const [selectedDate, setSelectedDate] =
    useState<string | null>(null);

  const [dateControls, setDateControls] =
    useState<Record<string, DateControl>>({});

  const [showDateModal, setShowDateModal] =
    useState(false);

  const [dateModalStatus, setDateModalStatus] =
    useState<DayStatus>("unavailable");

  const [dateNote, setDateNote] =
    useState("");

  const [profile, setProfile] =
    useState<DoctorSettings>({
      specialization: "General Physician",
      experience: "5",
      consultationFee: "500",
      languages: "English, Hindi",
      clinic: "MediCare Clinic",
      consultationType: "Both",
      rating: "4.8",
    });

  const doctorId =
    currentUser?.role === "doctor"
      ? String(currentUser.id || "")
          .trim()
          .toLowerCase()
      : "";

  useEffect(() => {
    if (
      currentUser &&
      currentUser.role !== "doctor"
    ) {
      router.replace("/doctor-login");
    }
  }, [currentUser, router]);

  /*
   * Load saved doctor controls
   */
  useEffect(() => {
    if (!doctorId) return;

    try {
      const savedDates =
        localStorage.getItem(
          `doctor_date_controls_${doctorId}`
        );

      const savedProfile =
        localStorage.getItem(
          `doctor_settings_${doctorId}`
        );

      const savedStatus =
        localStorage.getItem(
          `doctor_live_status_${doctorId}`
        );

      if (savedDates) {
        setDateControls(
          JSON.parse(savedDates)
        );
      }

      if (savedProfile) {
        setProfile(
          JSON.parse(savedProfile)
        );
      }

      if (
        savedStatus === "available" ||
        savedStatus === "busy" ||
        savedStatus === "unavailable"
      ) {
        setLiveStatus(
          savedStatus as DayStatus
        );
      }
    } catch (err) {
      console.error(
        "Unable to load doctor settings:",
        err
      );
    }
  }, [doctorId]);

  /*
   * Save date controls
   */
  useEffect(() => {
    if (!doctorId) return;

    localStorage.setItem(
      `doctor_date_controls_${doctorId}`,
      JSON.stringify(dateControls)
    );
  }, [dateControls, doctorId]);

  /*
   * Save doctor profile
   */
  useEffect(() => {
    if (!doctorId) return;

    localStorage.setItem(
      `doctor_settings_${doctorId}`,
      JSON.stringify(profile)
    );
  }, [profile, doctorId]);

  /*
   * Save live status
   */
  useEffect(() => {
    if (!doctorId) return;

    localStorage.setItem(
      `doctor_live_status_${doctorId}`,
      liveStatus
    );
  }, [liveStatus, doctorId]);

  /*
   * Doctor availability
   */
  const doctorAvailability = useMemo(() => {
    if (!doctorId) return [];

    return availability.filter((item) => {
      const itemDoctorId = String(
        item?.doctorId || ""
      )
        .trim()
        .toLowerCase();

      return (
        itemDoctorId === doctorId &&
        item?.isAvailable === true
      );
    });
  }, [availability, doctorId]);

  /*
   * Group availability by day
   */
  const groupedAvailability = useMemo(() => {
    return DAYS.map((day) => ({
      day,
      items: doctorAvailability.filter(
        (item) =>
          item.dayOfWeek === day
      ),
    }));
  }, [doctorAvailability]);

  const today = new Date();

  const todayString =
    formatDateForSlot(today);

  const todayControl =
    dateControls[todayString];

  const todayStatus =
    todayControl?.status ||
    liveStatus;

  /*
   * Today's available slots
   */
  const availableTodaySlots =
    slots.filter((slot) => {
      const slotDoctorId =
        String(
          slot?.doctorId || ""
        )
          .trim()
          .toLowerCase();

      return (
        slotDoctorId === doctorId &&
        slot?.date === todayString &&
        slot?.status === "available"
      );
    }).length;

  /*
   * Today's booked slots
   */
  const bookedToday =
    slots.filter((slot) => {
      const slotDoctorId =
        String(
          slot?.doctorId || ""
        )
          .trim()
          .toLowerCase();

      return (
        slotDoctorId === doctorId &&
        slot?.date === todayString &&
        slot?.status === "booked"
      );
    }).length;

  const blockedDates =
    Object.values(
      dateControls
    ).filter(
      (item) =>
        item.status ===
        "unavailable"
    ).length;

  const busyDates =
    Object.values(
      dateControls
    ).filter(
      (item) =>
        item.status === "busy"
    ).length;

  /*
   * Clear messages
   */
  const clearMessages = () => {
    setError("");
    setMessage("");
  };

  /*
   * Change live status
   */
  const updateLiveStatus = (
    status: DayStatus
  ) => {
    clearMessages();

    setLiveStatus(status);

    if (status === "available") {
      setMessage(
        "You are now visible as Available to patients."
      );
    }

    if (status === "busy") {
      setMessage(
        "You are now visible as Busy to patients."
      );
    }

    if (
      status === "unavailable"
    ) {
      setMessage(
        "You are now visible as Unavailable to patients."
      );
    }
  };

  /*
   * Add recurring availability
   */
  const handleAddAvailability = () => {
    clearMessages();

    if (!doctorId) {
      setError(
        "Doctor session not found. Please login again."
      );
      return;
    }

    if (!startTime || !endTime) {
      setError(
        "Please select start and end time."
      );
      return;
    }

    const startMinutes =
      timeToMinutes(startTime);

    const endMinutes =
      timeToMinutes(endTime);

    if (
      startMinutes >=
      endMinutes
    ) {
      setError(
        "End time must be greater than start time."
      );
      return;
    }

    /*
     * 9 AM - 6 PM restriction
     */
    if (
      startMinutes < 540 ||
      endMinutes > 1080
    ) {
      setError(
        "Availability must be between 9:00 AM and 6:00 PM."
      );
      return;
    }

    if (
      !DURATIONS.includes(
        slotDuration
      )
    ) {
      setError(
        "Please select a valid slot duration."
      );
      return;
    }

    const alreadyExists =
      doctorAvailability.some(
        (item) =>
          item.dayOfWeek ===
            selectedDay &&
          item.startTime ===
            startTime &&
          item.endTime ===
            endTime &&
          item.slotDuration ===
            slotDuration
      );

    if (alreadyExists) {
      setError(
        "This availability already exists."
      );
      return;
    }

    setLoading(true);

    try {
      const now =
        new Date().toISOString();

      const newAvailability:
        DoctorAvailability = {
        id:
          typeof crypto !==
            "undefined" &&
          typeof crypto.randomUUID ===
            "function"
            ? crypto.randomUUID()
            : `availability_${Date.now()}`,

        doctorId,

        dayOfWeek:
          selectedDay,

        startTime,

        endTime,

        slotDuration,

        isAvailable: true,

        createdAt: now,

        updatedAt: now,
      };

      setDoctorAvailability(
        newAvailability
      );

      /*
       * Generate appointment slots
       */
      const generatedTimes =
        generateTimeSlots(
          startTime,
          endTime,
          slotDuration
        );

      const date =
        getNextDateForDay(
          selectedDay
        );

      generatedTimes.forEach(
        (time) => {
          const slotEndMinutes =
            timeToMinutes(time) +
            slotDuration;

          if (
            slotEndMinutes <=
            endMinutes
          ) {
            const exists =
              slots.some(
                (slot) =>
                  String(
                    slot?.doctorId ||
                      ""
                  )
                    .trim()
                    .toLowerCase() ===
                    doctorId &&
                  slot?.date ===
                    date &&
                  slot?.startTime ===
                    time
              );

            if (!exists) {
              addTimeSlot({
                id:
                  typeof crypto !==
                    "undefined" &&
                  typeof crypto.randomUUID ===
                    "function"
                    ? crypto.randomUUID()
                    : `slot_${Date.now()}_${time.replace(
                        ":",
                        ""
                      )}`,

                doctorId,

                date,

                startTime: time,

                endTime:
                  minutesToTime(
                    slotEndMinutes
                  ),

                status:
                  "available",

                createdAt: now,

                updatedAt: now,
              });
            }
          }
        }
      );

      setMessage(
        `${selectedDay} availability added successfully.`
      );
    } catch (err) {
      console.error(
        "Error adding availability:",
        err
      );

      setError(
        "Unable to add availability. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  /*
   * Remove availability
   */
  const handleRemove = (
    item: DoctorAvailability
  ) => {
    clearMessages();

    try {
      setDoctorAvailability({
        ...item,
        isAvailable: false,
        updatedAt:
          new Date().toISOString(),
      });

      setMessage(
        `${item.dayOfWeek} availability removed.`
      );
    } catch (err) {
      console.error(
        "Error removing availability:",
        err
      );

      setError(
        "Unable to remove availability."
      );
    }
  };

  /*
   * Calendar
   */
  const calendarDays = useMemo(
    () =>
      getCalendarDays(
        currentYear,
        currentMonth
      ),
    [currentYear, currentMonth]
  );

  const monthName =
    new Date(
      currentYear,
      currentMonth,
      1
    ).toLocaleString(
      "en-US",
      {
        month: "long",
        year: "numeric",
      }
    );

  const changeMonth = (
    direction: number
  ) => {
    const next = new Date(
      currentYear,
      currentMonth +
        direction,
      1
    );

    setCurrentMonth(
      next.getMonth()
    );

    setCurrentYear(
      next.getFullYear()
    );
  };

  /*
   * Open date popup
   */
  const openDateControl = (
    date: string
  ) => {
    clearMessages();

    setSelectedDate(date);

    const existing =
      dateControls[date];

    setDateModalStatus(
      existing?.status ||
        "unavailable"
    );

    setDateNote(
      existing?.note || ""
    );

    setShowDateModal(true);
  };

  /*
   * Save date status
   */
  const saveDateControl = () => {
    if (!selectedDate) return;

    setDateControls((prev) => ({
      ...prev,
      [selectedDate]: {
        status:
          dateModalStatus,
        note: dateNote,
      },
    }));

    setShowDateModal(false);

    setMessage(
      `${formatDisplayDate(
        selectedDate
      )} marked as ${dateModalStatus}.`
    );
  };

  /*
   * Remove date status
   */
  const clearDateControl = (
    date: string
  ) => {
    setDateControls((prev) => {
      const copy = {
        ...prev,
      };

      delete copy[date];

      return copy;
    });

    setMessage(
      `${formatDisplayDate(
        date
      )} schedule control removed.`
    );
  };

  /*
   * Profile
   */
  const updateProfile = (
    key: keyof DoctorSettings,
    value: string
  ) => {
    setProfile((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  /*
   * Auth loading
   */
  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-blue-50">
        <div className="text-center">
          <div className="animate-spin h-10 w-10 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4" />

          <p className="text-slate-600 font-medium">
            Loading Doctor Portal...
          </p>
        </div>
      </div>
    );
  }

  /*
   * Access protection
   */
  if (
    currentUser.role !==
    "doctor"
  ) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-blue-50">
        <div className="bg-white rounded-3xl p-8 shadow-xl text-center">
          <h2 className="text-xl font-black text-slate-900">
            Access Denied
          </h2>

          <p className="text-slate-500 mt-2">
            Doctor access is required.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">

      {/* =========================
          SIDEBAR
      ========================= */}

      <aside className="hidden lg:flex w-72 bg-white border-r border-blue-100 flex-col sticky top-0 h-screen">

        <div className="p-6 border-b border-blue-100">
          <Link
            href="/doctor/dashboard"
            className="text-2xl font-black tracking-tight text-blue-600"
          >
            Medi
            <span className="text-blue-800">
              Care
            </span>
          </Link>

          <p className="text-xs text-blue-400 font-bold mt-1 tracking-wider">
            DOCTOR PORTAL
          </p>
        </div>

        <div className="p-5">
          <div className="rounded-2xl bg-blue-50 border border-blue-100 p-4">

            <div className="flex items-center gap-3">
              <Avatar
                name={
                  currentUser.name
                }
              />

              <div className="min-w-0">
                <p className="font-bold text-slate-900 truncate">
                  Dr.{" "}
                  {currentUser.name}
                </p>

                <p className="text-xs text-blue-600 truncate">
                  {
                    profile.specialization
                  }
                </p>
              </div>
            </div>

            <div className="mt-4">
              <StatusBadge
                status={
                  liveStatus
                }
              />
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-1 overflow-y-auto">

          <SidebarLink
            href="/doctor/dashboard"
            label="Dashboard"
            icon="⌂"
          />

          <SidebarLink
            href="/doctor/dashboard/appointments"
            label="Appointments"
            icon="▣"
          />

          <SidebarLink
            href="/doctor/dashboard/patients"
            label="Patients"
            icon="♙"
          />

          <SidebarLink
            href="/doctor/dashboard/availability"
            label="Availability"
            icon="◷"
            active
          />

          <SidebarLink
            href="/doctor/dashboard/prescriptions"
            label="Prescriptions"
            icon="▤"
          />

          <SidebarLink
            href="/doctor/dashboard/profile"
            label="Profile"
            icon="◎"
          />

          <SidebarLink
            href="/doctor/dashboard/notifications"
            label="Notifications"
            icon="♢"
          />
        </nav>

        <div className="p-4 border-t border-blue-100">
          <p className="text-xs text-blue-400 text-center font-semibold">
            MediCare Doctor Portal
          </p>
        </div>
      </aside>

      {/* =========================
          MAIN
      ========================= */}

      <main className="flex-1 min-w-0">

        {/* HEADER */}

        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xl border-b border-blue-100">

          <div className="px-4 sm:px-6 lg:px-8 py-4">

            <div className="flex items-center justify-between gap-4">

              <div>
                <p className="text-xs font-black tracking-widest text-blue-600 uppercase">
                  Doctor Control Center
                </p>

                <h1 className="text-2xl sm:text-3xl font-black mt-1 text-slate-900">
                  Availability
                </h1>

                <p className="text-sm text-slate-500 mt-1">
                  Manage your schedule and patient visibility.
                </p>
              </div>

              <div className="hidden sm:flex items-center gap-3">
                <Avatar
                  name={
                    currentUser.name
                  }
                />

                <div>
                  <p className="font-bold text-sm text-slate-900">
                    Dr.{" "}
                    {currentUser.name}
                  </p>

                  <p className="text-xs text-slate-500">
                    {
                      currentUser.email
                    }
                  </p>
                </div>
              </div>

            </div>

          </div>
        </header>

        <div className="p-4 sm:p-6 lg:p-8 max-w-[1500px] mx-auto">

          {/* ALERT */}

          {error && (
            <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
              <div className="flex items-center gap-3">
                <span className="text-lg">
                  ⚠
                </span>

                {error}
              </div>
            </div>
          )}

          {message && (
            <div className="mb-5 rounded-2xl border border-blue-200 bg-blue-50 px-5 py-4 text-sm text-blue-700">
              <div className="flex items-center gap-3">
                <span className="text-lg">
                  ✓
                </span>

                {message}
              </div>
            </div>
          )}

          {/* =========================
              LIVE STATUS
          ========================= */}

          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-blue-600 to-blue-700 text-white p-6 sm:p-8 shadow-xl shadow-blue-600/10 mb-6">

            <div className="absolute right-0 top-0 w-72 h-72 rounded-full bg-white/10 blur-3xl" />

            <div className="relative grid grid-cols-1 xl:grid-cols-[1fr_auto] gap-8 items-center">

              <div>

                <div className="flex flex-wrap items-center gap-3 mb-4">

                  <StatusBadge
                    status={
                      todayStatus
                    }
                    dark
                  />

                  <span className="text-xs text-blue-100">
                    Patient visibility
                  </span>

                </div>

                <h2 className="text-2xl sm:text-4xl font-black">
                  {todayStatus ===
                  "available"
                    ? "You are available"
                    : todayStatus ===
                      "busy"
                    ? "You are currently busy"
                    : "You are unavailable"}
                </h2>

                <p className="text-blue-100 mt-3 max-w-2xl">
                  Control how patients see your current consultation status.
                </p>

              </div>

              <div className="bg-white/10 border border-white/20 rounded-2xl p-2 grid grid-cols-3 gap-2">

                <StatusButton
                  status="available"
                  active={
                    liveStatus ===
                    "available"
                  }
                  onClick={() =>
                    updateLiveStatus(
                      "available"
                    )
                  }
                />

                <StatusButton
                  status="busy"
                  active={
                    liveStatus ===
                    "busy"
                  }
                  onClick={() =>
                    updateLiveStatus(
                      "busy"
                    )
                  }
                />

                <StatusButton
                  status="unavailable"
                  active={
                    liveStatus ===
                    "unavailable"
                  }
                  onClick={() =>
                    updateLiveStatus(
                      "unavailable"
                    )
                  }
                />

              </div>
            </div>
          </section>

          {/* =========================
              STATS
          ========================= */}

          <section className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">

            <StatCard
              title="Today's Status"
              value={capitalize(
                todayStatus
              )}
              icon="◉"
              highlight
            />

            <StatCard
              title="Available Slots"
              value={String(
                availableTodaySlots
              )}
              icon="◷"
            />

            <StatCard
              title="Booked Today"
              value={String(
                bookedToday
              )}
              icon="▣"
            />

            <StatCard
              title="Blocked Dates"
              value={String(
                blockedDates
              )}
              icon="■"
            />

            <StatCard
              title="Rating"
              value={`★ ${profile.rating}`}
              icon="★"
            />

          </section>

          {/* =========================
              CALENDAR + PROFILE
          ========================= */}

          <div className="grid grid-cols-1 xl:grid-cols-[1.15fr_0.85fr] gap-6">

            {/* CALENDAR */}

            <section className="bg-white border border-blue-100 rounded-3xl shadow-sm overflow-hidden">

              <div className="p-5 sm:p-6 border-b border-blue-100">

                <div className="flex items-center justify-between gap-3">

                  <div>

                    <p className="text-xs font-black uppercase tracking-widest text-blue-600">
                      Schedule Planner
                    </p>

                    <h2 className="text-xl font-black mt-1 text-slate-900">
                      {monthName}
                    </h2>

                    <p className="text-sm text-slate-500 mt-1">
                      Click any date to set its availability.
                    </p>

                  </div>

                  <div className="flex gap-2">

                    <button
                      type="button"
                      onClick={() =>
                        changeMonth(
                          -1
                        )
                      }
                      className="w-10 h-10 rounded-xl border border-blue-100 bg-white hover:bg-blue-50 text-blue-600 font-black transition"
                    >
                      ←
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        changeMonth(
                          1
                        )
                      }
                      className="w-10 h-10 rounded-xl border border-blue-100 bg-white hover:bg-blue-50 text-blue-600 font-black transition"
                    >
                      →
                    </button>

                  </div>

                </div>

              </div>

              <div className="p-4 sm:p-6">

                <div className="grid grid-cols-7 mb-3">

                  {[
                    "MON",
                    "TUE",
                    "WED",
                    "THU",
                    "FRI",
                    "SAT",
                    "SUN",
                  ].map(
                    (day) => (
                      <div
                        key={day}
                        className="text-center text-[10px] sm:text-xs font-black text-blue-400"
                      >
                        {day}
                      </div>
                    )
                  )}

                </div>

                <div className="grid grid-cols-7 gap-2">

                  {calendarDays.map(
                    (
                      date,
                      index
                    ) => {

                      if (!date) {
                        return (
                          <div
                            key={`empty-${index}`}
                            className="min-h-[65px] sm:min-h-[90px]"
                          />
                        );
                      }

                      const control =
                        dateControls[
                          date
                        ];

                      const isToday =
                        date ===
                        todayString;

                      return (
                        <button
                          key={date}
                          type="button"
                          onClick={() =>
                            openDateControl(
                              date
                            )
                          }
                          className={`min-h-[65px] sm:min-h-[90px] text-left rounded-2xl border p-2 transition hover:-translate-y-0.5 hover:shadow-md ${
                            control?.status ===
                            "unavailable"
                              ? "bg-red-50 border-red-200"
                              : control?.status ===
                                "busy"
                              ? "bg-blue-50 border-blue-300"
                              : control?.status ===
                                "available"
                              ? "bg-sky-50 border-sky-200"
                              : isToday
                              ? "bg-blue-50 border-blue-400"
                              : "bg-white border-blue-50 hover:border-blue-200"
                          }`}
                        >

                          <div className="flex items-center justify-between">

                            <span
                              className={`text-sm font-black ${
                                isToday
                                  ? "text-blue-600"
                                  : "text-slate-700"
                              }`}
                            >
                              {getDayNumber(
                                date
                              )}
                            </span>

                            {isToday && (
                              <span className="text-[7px] sm:text-[8px] bg-blue-600 text-white px-1.5 py-0.5 rounded-full">
                                TODAY
                              </span>
                            )}

                          </div>

                          <div className="mt-3">

                            {control ? (
                              <StatusDot
                                status={
                                  control.status
                                }
                                label
                              />
                            ) : (
                              <span className="text-[10px] text-slate-400">
                                Default
                              </span>
                            )}

                          </div>

                          {control?.note && (
                            <p className="hidden sm:block mt-1 text-[9px] text-slate-500 truncate">
                              {
                                control.note
                              }
                            </p>
                          )}

                        </button>
                      );
                    }
                  )}

                </div>

                <div className="flex flex-wrap gap-4 mt-6 pt-5 border-t border-blue-50">

                  <Legend
                    status="available"
                    text="Available"
                  />

                  <Legend
                    status="busy"
                    text="Busy"
                  />

                  <Legend
                    status="unavailable"
                    text="Unavailable"
                  />

                </div>

              </div>

            </section>

            {/* PROFILE */}

            <section className="bg-white border border-blue-100 rounded-3xl shadow-sm overflow-hidden">

              <div className="p-5 sm:p-6 border-b border-blue-100">

                <p className="text-xs font-black uppercase tracking-widest text-blue-600">
                  Patient Profile
                </p>

                <h2 className="text-xl font-black mt-1">
                  Professional Details
                </h2>

                <p className="text-sm text-slate-500 mt-1">
                  Information visible to patients.
                </p>

              </div>

              <div className="p-5 sm:p-6 space-y-4">

                <ProfileInput
                  label="Specialization"
                  value={
                    profile.specialization
                  }
                  onChange={(value) =>
                    updateProfile(
                      "specialization",
                      value
                    )
                  }
                />

                <div className="grid grid-cols-2 gap-4">

                  <ProfileInput
                    label="Experience"
                    value={
                      profile.experience
                    }
                    suffix="years"
                    onChange={(value) =>
                      updateProfile(
                        "experience",
                        value
                      )
                    }
                  />

                  <ProfileInput
                    label="Consultation Fee"
                    value={
                      profile.consultationFee
                    }
                    suffix="₹"
                    onChange={(value) =>
                      updateProfile(
                        "consultationFee",
                        value
                      )
                    }
                  />

                </div>

                <ProfileInput
                  label="Languages"
                  value={
                    profile.languages
                  }
                  onChange={(value) =>
                    updateProfile(
                      "languages",
                      value
                    )
                  }
                />

                <ProfileInput
                  label="Clinic / Hospital"
                  value={
                    profile.clinic
                  }
                  onChange={(value) =>
                    updateProfile(
                      "clinic",
                      value
                    )
                  }
                />

                <Field label="Consultation Type">

                  <select
                    value={
                      profile.consultationType
                    }
                    onChange={(e) =>
                      updateProfile(
                        "consultationType",
                        e.target.value
                      )
                    }
                    className="input"
                  >
                    <option>
                      Online
                    </option>

                    <option>
                      In-person
                    </option>

                    <option>
                      Both
                    </option>
                  </select>

                </Field>

                <div className="rounded-2xl bg-blue-50 border border-blue-100 p-4">

                  <div className="flex items-center justify-between">

                    <div>

                      <p className="text-xs font-black text-blue-600 uppercase">
                        Patient Rating
                      </p>

                      <p className="text-2xl font-black text-slate-900 mt-1">
                        ★{" "}
                        {
                          profile.rating
                        }
                      </p>

                    </div>

                    <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-2xl shadow-sm">
                      ⭐
                    </div>

                  </div>

                </div>

                <div className="grid grid-cols-2 gap-3">

                  <MiniInfo
                    title="Experience"
                    value={`${profile.experience} Years`}
                  />

                  <MiniInfo
                    title="Consultation"
                    value={
                      profile.consultationType
                    }
                  />

                </div>

              </div>

            </section>

          </div>

          {/* =========================
              WEEKLY SCHEDULE
          ========================= */}

          <section className="mt-6 bg-white border border-blue-100 rounded-3xl shadow-sm overflow-hidden">

            <div className="p-5 sm:p-6 border-b border-blue-100">

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">

                <div>

                  <p className="text-xs font-black uppercase tracking-widest text-blue-600">
                    Recurring Schedule
                  </p>

                  <h2 className="text-xl font-black mt-1">
                    Weekly Availability
                  </h2>

                  <p className="text-sm text-slate-500 mt-1">
                    Set your regular consultation hours.
                  </p>

                </div>

                <span className="px-4 py-2 rounded-full bg-blue-50 text-blue-700 text-xs font-black">
                  {
                    doctorAvailability.length
                  } ACTIVE
                </span>

              </div>

            </div>

            <div className="p-5 sm:p-6">

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

                <Field label="Day">

                  <select
                    value={
                      selectedDay
                    }
                    onChange={(e) =>
                      setSelectedDay(
                        e.target.value
                      )
                    }
                    className="input"
                  >
                    {DAYS.map(
                      (day) => (
                        <option
                          key={day}
                          value={day}
                        >
                          {day}
                        </option>
                      )
                    )}
                  </select>

                </Field>

                <Field label="Start Time">

                  <input
                    type="time"
                    value={
                      startTime
                    }
                    min="09:00"
                    max="18:00"
                    onChange={(e) =>
                      setStartTime(
                        e.target.value
                      )
                    }
                    className="input"
                  />

                </Field>

                <Field label="End Time">

                  <input
                    type="time"
                    value={
                      endTime
                    }
                    min="09:00"
                    max="18:00"
                    onChange={(e) =>
                      setEndTime(
                        e.target.value
                      )
                    }
                    className="input"
                  />

                </Field>

                <Field label="Slot Duration">

                  <select
                    value={
                      slotDuration
                    }
                    onChange={(e) =>
                      setSlotDuration(
                        Number(
                          e.target.value
                        )
                      )
                    }
                    className="input"
                  >
                    {DURATIONS.map(
                      (duration) => (
                        <option
                          key={
                            duration
                          }
                          value={
                            duration
                          }
                        >
                          {duration} minutes
                        </option>
                      )
                    )}
                  </select>

                </Field>

              </div>

              <div className="mt-5 flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between">

                <div className="rounded-2xl bg-blue-50 border border-blue-100 px-5 py-4">

                  <p className="text-xs text-blue-500 font-bold uppercase">
                    Slot Preview
                  </p>

                  <p className="font-black text-lg mt-1 text-slate-900">
                    {formatTime(
                      startTime
                    )}{" "}
                    —{" "}
                    {formatTime(
                      endTime
                    )}
                  </p>

                  <p className="text-xs text-blue-600 mt-1">
                    {
                      slotDuration
                    }
                    -minute appointments
                  </p>

                </div>

                <button
                  type="button"
                  onClick={
                    handleAddAvailability
                  }
                  disabled={loading}
                  className="px-7 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-black text-sm shadow-lg shadow-blue-600/20 transition"
                >
                  {loading
                    ? "Creating..."
                    : "+ Add Availability"}
                </button>

              </div>

              <div className="mt-6 space-y-3">

                {groupedAvailability.map(
                  ({
                    day,
                    items,
                  }) => {

                    if (
                      items.length ===
                      0
                    ) {
                      return null;
                    }

                    return (
                      <div
                        key={day}
                        className="rounded-2xl border border-blue-100 overflow-hidden"
                      >

                        <div className="bg-blue-50 px-4 py-3 flex items-center justify-between">

                          <h3 className="font-black text-sm text-blue-900">
                            {day}
                          </h3>

                          <span className="text-xs text-blue-500">
                            {
                              items.length
                            } schedule
                            {items.length >
                            1
                              ? "s"
                              : ""}
                          </span>

                        </div>

                        <div className="divide-y divide-blue-50">

                          {items.map(
                            (
                              item
                            ) => (
                              <div
                                key={
                                  item.id
                                }
                                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                              >

                                <div className="flex items-center gap-4">

                                  <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-black">
                                    ◷
                                  </div>

                                  <div>

                                    <p className="font-black text-slate-900">
                                      {formatTime(
                                        item.startTime
                                      )}{" "}
                                      —{" "}
                                      {formatTime(
                                        item.endTime
                                      )}
                                    </p>

                                    <p className="text-xs text-slate-500 mt-1">
                                      {
                                        item.slotDuration
                                      }
                                      -minute slots
                                    </p>

                                  </div>

                                </div>

                                <button
                                  type="button"
                                  onClick={() =>
                                    handleRemove(
                                      item
                                    )
                                  }
                                  className="px-4 py-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-bold transition"
                                >
                                  Remove
                                </button>

                              </div>
                            )
                          )}

                        </div>

                      </div>
                    );
                  }
                )}

                {doctorAvailability.length ===
                  0 && (
                  <div className="py-12 text-center rounded-2xl border border-dashed border-blue-200 bg-blue-50/40">

                    <div className="w-14 h-14 mx-auto rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center text-2xl">
                      ◷
                    </div>

                    <h3 className="font-black mt-4">
                      No recurring schedule
                    </h3>

                    <p className="text-sm text-slate-500 mt-1">
                      Add your first consultation schedule above.
                    </p>

                  </div>
                )}

              </div>

            </div>

          </section>

          {/* =========================
              QUICK ACTIONS
          ========================= */}

          <section className="mt-6">

            <div className="mb-4">

              <p className="text-xs font-black uppercase tracking-widest text-blue-600">
                Quick Controls
              </p>

              <h2 className="text-xl font-black mt-1">
                Fast Schedule Actions
              </h2>

            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

              <QuickAction
                title="Block Today"
                description="Mark today as unavailable."
                icon="🚫"
                onClick={() =>
                  openDateControl(
                    todayString
                  )
                }
              />

              <QuickAction
                title="Mark Busy"
                description="Show patients that you are temporarily busy."
                icon="🟡"
                onClick={() =>
                  updateLiveStatus(
                    "busy"
                  )
                }
              />

              <QuickAction
                title="Available Now"
                description="Start accepting consultations."
                icon="🟢"
                onClick={() =>
                  updateLiveStatus(
                    "available"
                  )
                }
              />

            </div>

          </section>

          {/* =========================
              INFORMATION
          ========================= */}

          <section className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">

            <InfoCard
              title="Patient Visibility"
              text="Your live status helps patients know whether you are currently accepting consultations."
              icon="◉"
            />

            <InfoCard
              title="Smart Calendar"
              text="Block specific dates, mark busy days or make selected dates available."
              icon="▣"
            />

            <InfoCard
              title="Flexible Schedule"
              text="Create different working hours and slot durations for every day."
              icon="◷"
            />

          </section>

        </div>
      </main>

      {/* =========================
          DATE MODAL
      ========================= */}

      {showDateModal &&
        selectedDate && (
          <div className="fixed inset-0 z-50 bg-blue-950/40 backdrop-blur-sm flex items-center justify-center p-4">

            <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden">

              <div className="p-6 border-b border-blue-100 flex items-start justify-between">

                <div>

                  <p className="text-xs font-black text-blue-600 uppercase tracking-widest">
                    Date Control
                  </p>

                  <h2 className="text-xl font-black mt-1">
                    {formatDisplayDate(
                      selectedDate
                    )}
                  </h2>

                </div>

                <button
                  type="button"
                  onClick={() =>
                    setShowDateModal(
                      false
                    )
                  }
                  className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 font-bold"
                >
                  ×
                </button>

              </div>

              <div className="p-6 space-y-5">

                <div>

                  <label className="text-xs font-black text-slate-600">
                    Date Status
                  </label>

                  <div className="grid grid-cols-3 gap-2 mt-2">

                    {(
                      [
                        "available",
                        "busy",
                        "unavailable",
                      ] as DayStatus[]
                    ).map(
                      (status) => (
                        <button
                          key={
                            status
                          }
                          type="button"
                          onClick={() =>
                            setDateModalStatus(
                              status
                            )
                          }
                          className={`p-3 rounded-xl border text-xs font-black capitalize transition ${
                            dateModalStatus ===
                            status
                              ? status ===
                                "available"
                                ? "bg-blue-600 border-blue-600 text-white"
                                : status ===
                                  "busy"
                                ? "bg-blue-100 border-blue-300 text-blue-700"
                                : "bg-red-50 border-red-300 text-red-700"
                              : "border-blue-100 text-slate-500 hover:bg-blue-50"
                          }`}
                        >
                          {status}
                        </button>
                      )
                    )}

                  </div>

                </div>

                <div>

                  <label className="text-xs font-black text-slate-600">
                    Note
                  </label>

                  <textarea
                    value={
                      dateNote
                    }
                    onChange={(e) =>
                      setDateNote(
                        e.target.value
                      )
                    }
                    placeholder="Example: Holiday, conference, personal work..."
                    rows={3}
                    className="w-full mt-2 rounded-xl border border-blue-100 bg-blue-50/40 p-3 text-sm outline-none focus:border-blue-500 resize-none"
                  />

                </div>

                <div className="flex gap-3">

                  <button
                    type="button"
                    onClick={() => {
                      clearDateControl(
                        selectedDate
                      );

                      setShowDateModal(
                        false
                      );
                    }}
                    className="flex-1 py-3 rounded-xl border border-blue-100 text-slate-600 font-bold text-sm hover:bg-blue-50"
                  >
                    Clear
                  </button>

                  <button
                    type="button"
                    onClick={
                      saveDateControl
                    }
                    className="flex-1 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-sm"
                  >
                    Save Status
                  </button>

                </div>

              </div>

            </div>

          </div>
        )}
    </div>
  );
}

/* =========================
   SIDEBAR LINK
========================= */

function SidebarLink({
  href,
  label,
  icon,
  active = false,
}: {
  href: string;
  label: string;
  icon: string;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition ${
        active
          ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
          : "text-slate-600 hover:bg-blue-50 hover:text-blue-700"
      }`}
    >
      <span className="w-5 text-center">
        {icon}
      </span>

      {label}
    </Link>
  );
}

/* =========================
   AVATAR
========================= */

function Avatar({
  name,
}: {
  name?: string;
}) {
  const initial =
    name?.charAt(0)?.toUpperCase() ||
    "D";

  return (
    <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-black shadow-md shadow-blue-600/20">
      {initial}
    </div>
  );
}

/* =========================
   STATUS BADGE
========================= */

function StatusBadge({
  status,
  dark = false,
}: {
  status: DayStatus;
  dark?: boolean;
}) {
  const config = {
    available: {
      label: "Available",
      dot: "bg-emerald-400",
      bg: dark
        ? "bg-white/10"
        : "bg-blue-50",
      text: dark
        ? "text-white"
        : "text-blue-700",
    },

    busy: {
      label: "Busy",
      dot: "bg-amber-400",
      bg: dark
        ? "bg-white/10"
        : "bg-blue-50",
      text: dark
        ? "text-white"
        : "text-blue-700",
    },

    unavailable: {
      label: "Unavailable",
      dot: "bg-red-400",
      bg: dark
        ? "bg-white/10"
        : "bg-red-50",
      text: dark
        ? "text-white"
        : "text-red-700",
    },
  };

  const item =
    config[status];

  return (
    <span
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-black ${item.bg} ${item.text}`}
    >
      <span
        className={`w-2 h-2 rounded-full ${item.dot}`}
      />

      {item.label}
    </span>
  );
}

/* =========================
   STATUS BUTTON
========================= */

function StatusButton({
  status,
  active,
  onClick,
}: {
  status: DayStatus;
  active: boolean;
  onClick: () => void;
}) {
  const labels = {
    available: "ON",
    busy: "BUSY",
    unavailable: "OFF",
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-4 py-3 rounded-xl text-xs font-black transition ${
        active
          ? "bg-white text-blue-700 shadow-lg"
          : "text-blue-100 hover:bg-white/10"
      }`}
    >
      {labels[status]}
    </button>
  );
}

/* =========================
   STATUS DOT
========================= */

function StatusDot({
  status,
  label = false,
}: {
  status: DayStatus;
  label?: boolean;
}) {
  const styles = {
    available:
      "bg-blue-100 text-blue-700",

    busy:
      "bg-blue-200 text-blue-800",

    unavailable:
      "bg-red-100 text-red-700",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-[9px] font-black capitalize ${styles[status]}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current" />

      {label && status}
    </span>
  );
}

/* =========================
   LEGEND
========================= */

function Legend({
  status,
  text,
}: {
  status: DayStatus;
  text: string;
}) {
  return (
    <div className="flex items-center gap-2 text-xs text-slate-500">

      <span
        className={`w-2.5 h-2.5 rounded-full ${
          status ===
          "available"
            ? "bg-blue-500"
            : status ===
              "busy"
            ? "bg-blue-300"
            : "bg-red-400"
        }`}
      />

      {text}

    </div>
  );
}

/* =========================
   STAT CARD
========================= */

function StatCard({
  title,
  value,
  icon,
  highlight = false,
}: {
  title: string;
  value: string;
  icon: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
        highlight
          ? "bg-blue-600 text-white border-blue-600"
          : "bg-white border-blue-100"
      }`}
    >

      <div className="flex items-center justify-between">

        <span
          className={`text-xs font-bold ${
            highlight
              ? "text-blue-100"
              : "text-slate-400"
          }`}
        >
          {title}
        </span>

        <span
          className={`text-lg ${
            highlight
              ? "text-white"
              : "text-blue-600"
          }`}
        >
          {icon}
        </span>

      </div>

      <p className="text-xl font-black mt-3">
        {value}
      </p>

    </div>
  );
}

/* =========================
   FIELD
========================= */

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-xs font-black text-slate-600 mb-2">
        {label}
      </label>

      {children}
    </div>
  );
}

/* =========================
   PROFILE INPUT
========================= */

function ProfileInput({
  label,
  value,
  suffix,
  onChange,
}: {
  label: string;
  value: string;
  suffix?: string;
  onChange: (
    value: string
  ) => void;
}) {
  return (
    <div>

      <label className="block text-xs font-black text-slate-600 mb-2">
        {label}
      </label>

      <div className="relative">

        <input
          value={value}
          onChange={(e) =>
            onChange(
              e.target.value
            )
          }
          className="input pr-16"
        />

        {suffix && (
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-blue-400">
            {suffix}
          </span>
        )}

      </div>

    </div>
  );
}

/* =========================
   MINI INFO
========================= */

function MiniInfo({
  title,
  value,
}: {
  title: string;
  value: string;
}) {
  return (
    <div className="rounded-xl bg-slate-50 border border-blue-50 p-3">

      <p className="text-[10px] uppercase font-bold text-slate-400">
        {title}
      </p>

      <p className="text-sm font-black text-slate-800 mt-1 truncate">
        {value}
      </p>

    </div>
  );
}

/* =========================
   QUICK ACTION
========================= */

function QuickAction({
  title,
  description,
  icon,
  onClick,
}: {
  title: string;
  description: string;
  icon: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="text-left bg-white border border-blue-100 rounded-2xl p-5 hover:-translate-y-1 hover:shadow-lg hover:border-blue-200 transition"
    >

      <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center text-xl mb-4">
        {icon}
      </div>

      <h3 className="font-black text-slate-900">
        {title}
      </h3>

      <p className="text-xs text-slate-500 mt-1">
        {description}
      </p>

    </button>
  );
}

/* =========================
   INFORMATION CARD
========================= */

function InfoCard({
  title,
  text,
  icon,
}: {
  title: string;
  text: string;
  icon: string;
}) {
  return (
    <div className="bg-white border border-blue-100 rounded-2xl p-5 hover:shadow-md transition">

      <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-xl mb-4">
        {icon}
      </div>

      <h3 className="font-black text-slate-900">
        {title}
      </h3>

      <p className="text-sm text-slate-500 mt-1">
        {text}
      </p>

    </div>
  );
}

/* =========================
   CALENDAR
========================= */

function getCalendarDays(
  year: number,
  month: number
): (string | null)[] {
  const firstDay =
    new Date(
      year,
      month,
      1
    );

  const lastDay =
    new Date(
      year,
      month + 1,
      0
    );

  let start =
    firstDay.getDay();

  /*
   * Monday first
   */
  start =
    start === 0
      ? 6
      : start - 1;

  const days: (
    | string
    | null
  )[] = [];

  for (
    let i = 0;
    i < start;
    i++
  ) {
    days.push(null);
  }

  for (
    let day = 1;
    day <=
    lastDay.getDate();
    day++
  ) {
    days.push(
      formatDateForSlot(
        new Date(
          year,
          month,
          day
        )
      )
    );
  }

  while (
    days.length % 7 !==
    0
  ) {
    days.push(null);
  }

  return days;
}

/* =========================
   DATE FORMAT
========================= */

function formatDateForSlot(
  date: Date
): string {
  const year =
    date.getFullYear();

  const month =
    String(
      date.getMonth() + 1
    ).padStart(2, "0");

  const day =
    String(
      date.getDate()
    ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

/* =========================
   DISPLAY DATE
========================= */

function formatDisplayDate(
  date: string
): string {
  const parsed =
    new Date(
      `${date}T00:00:00`
    );

  return parsed.toLocaleDateString(
    "en-US",
    {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    }
  );
}

/* =========================
   DAY NUMBER
========================= */

function getDayNumber(
  date: string
): string {
  return String(
    Number(
      date.split("-")[2]
    )
  );
}

/* =========================
   CAPITALIZE
========================= */

function capitalize(
  value: string
): string {
  return (
    value.charAt(0).toUpperCase() +
    value.slice(1)
  );
}

/* =========================
   NEXT DATE
========================= */

function getNextDateForDay(
  day: string
): string {
  const dayIndex: Record<
    string,
    number
  > = {
    Sunday: 0,
    Monday: 1,
    Tuesday: 2,
    Wednesday: 3,
    Thursday: 4,
    Friday: 5,
    Saturday: 6,
  };

  const targetDay =
    dayIndex[day];

  if (
    targetDay === undefined
  ) {
    return formatDateForSlot(
      new Date()
    );
  }

  const today =
    new Date();

  const currentDay =
    today.getDay();

  let difference =
    targetDay -
    currentDay;

  if (difference < 0) {
    difference += 7;
  }

  const result =
    new Date(today);

  result.setDate(
    today.getDate() +
      difference
  );

  return formatDateForSlot(
    result
  );
}

/* =========================
   MINUTES TO TIME
========================= */

function minutesToTime(
  totalMinutes: number
): string {
  const safeMinutes =
    Math.max(
      0,
      Math.min(
        totalMinutes,
        1439
      )
    );

  const hours =
    Math.floor(
      safeMinutes / 60
    );

  const minutes =
    safeMinutes % 60;

  return `${String(
    hours
  ).padStart(
    2,
    "0"
  )}:${String(
    minutes
  ).padStart(
    2,
    "0"
  )}`;
}


 