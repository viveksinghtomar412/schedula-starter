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

export default function DoctorAvailabilityPage() {
  const router = useRouter();
  const { currentUser } = useAuth();

  const {
    availability: contextAvailability,
    slots: contextSlots,
    setDoctorAvailability,
    addTimeSlot,
  } = useAppointments();

  /*
   * IMPORTANT:
   * Context se availability/slots undefined bhi aaye,
   * to application crash nahi karegi.
   */
  const availability = Array.isArray(contextAvailability)
    ? contextAvailability
    : [];

  const slots = Array.isArray(contextSlots) ? contextSlots : [];

  const [selectedDay, setSelectedDay] = useState("Monday");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("18:00");
  const [slotDuration, setSlotDuration] = useState(30);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const doctorId =
    currentUser?.role === "doctor"
      ? String(currentUser.id || "").trim().toLowerCase()
      : "";

  useEffect(() => {
    if (currentUser && currentUser.role !== "doctor") {
      router.replace("/doctor-login");
    }
  }, [currentUser, router]);

  /*
   * Doctor ki active availability.
   * Yahan ab undefined.filter ka error nahi aayega.
   */
  const doctorAvailability = useMemo(() => {
    if (!doctorId) return [];

    return availability.filter((item) => {
      const itemDoctorId = String(item?.doctorId || "")
        .trim()
        .toLowerCase();

      return (
        itemDoctorId === doctorId &&
        item?.isAvailable === true
      );
    });
  }, [availability, doctorId]);

  /*
   * Weekly grouping
   */
  const groupedAvailability = useMemo(() => {
    return DAYS.map((day) => ({
      day,
      items: doctorAvailability.filter(
        (item) => item.dayOfWeek === day
      ),
    }));
  }, [doctorAvailability]);

  const clearMessages = () => {
    setError("");
    setMessage("");
  };

  const handleAddAvailability = () => {
    clearMessages();

    if (!doctorId) {
      setError("Doctor session not found. Please login again.");
      return;
    }

    if (!startTime || !endTime) {
      setError("Please select start and end time.");
      return;
    }

    const startMinutes = timeToMinutes(startTime);
    const endMinutes = timeToMinutes(endTime);

    if (startMinutes >= endMinutes) {
      setError("End time must be greater than start time.");
      return;
    }

    if (!DURATIONS.includes(slotDuration)) {
      setError("Please select a valid slot duration.");
      return;
    }

    /*
     * Duplicate availability check
     */
    const alreadyExists = doctorAvailability.some(
      (item) =>
        item.dayOfWeek === selectedDay &&
        item.startTime === startTime &&
        item.endTime === endTime &&
        item.slotDuration === slotDuration
    );

    if (alreadyExists) {
      setError("This availability already exists.");
      return;
    }

    setLoading(true);

    try {
      const now = new Date().toISOString();

      const newAvailability: DoctorAvailability = {
        id:
          typeof crypto !== "undefined" &&
          typeof crypto.randomUUID === "function"
            ? crypto.randomUUID()
            : `availability_${Date.now()}`,

        doctorId,

        dayOfWeek: selectedDay,

        startTime,

        endTime,

        slotDuration,

        isAvailable: true,

        createdAt: now,

        updatedAt: now,
      };

      /*
       * Save doctor availability
       */
      setDoctorAvailability(newAvailability);

      /*
       * Generate slots
       */
      const generatedTimes = generateTimeSlots(
        startTime,
        endTime,
        slotDuration
      );

      const date = getNextDateForDay(selectedDay);

      generatedTimes.forEach((time) => {
        const slotEndMinutes =
          timeToMinutes(time) + slotDuration;

        if (slotEndMinutes <= endMinutes) {
          const exists = slots.some(
            (slot) =>
              String(slot?.doctorId || "")
                .trim()
                .toLowerCase() === doctorId &&
              slot?.date === date &&
              slot?.startTime === time
          );

          if (!exists) {
            addTimeSlot({
              id:
                typeof crypto !== "undefined" &&
                typeof crypto.randomUUID === "function"
                  ? crypto.randomUUID()
                  : `slot_${Date.now()}_${time.replace(
                      ":",
                      ""
                    )}`,

              doctorId,

              date,

              startTime: time,

              endTime: minutesToTime(slotEndMinutes),

              status: "available",

              createdAt: now,

              updatedAt: now,
            });
          }
        }
      });

      setMessage(
        `${selectedDay} availability added successfully.`
      );
    } catch (err) {
      console.error(
        "Error adding doctor availability:",
        err
      );

      setError(
        "Unable to add availability. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = (item: DoctorAvailability) => {
    clearMessages();

    try {
      setDoctorAvailability({
        ...item,
        isAvailable: false,
        updatedAt: new Date().toISOString(),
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
        "Unable to remove availability. Please try again."
      );
    }
  };

  /*
   * Auth loading state
   */
  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4" />

          <p className="text-slate-600">
            Loading...
          </p>
        </div>
      </div>
    );
  }

  /*
   * Only doctor can access this page
   */
  if (currentUser.role !== "doctor") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-slate-800">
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
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <aside className="hidden lg:flex w-64 bg-white border-r border-slate-200 flex-col">
        <div className="p-6 border-b border-slate-200">
          <Link
            href="/doctor/dashboard"
            className="text-2xl font-bold text-blue-600"
          >
            MediCare
          </Link>

          <p className="text-xs text-slate-500 mt-1">
            Doctor Portal
          </p>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          <SidebarLink
            href="/doctor/dashboard"
            label="Dashboard"
            icon="▦"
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

        <div className="p-4 border-t border-slate-200">
          <div className="flex items-center gap-3">
            <Avatar name={currentUser.name} />

            <div className="min-w-0">
              <p className="font-semibold text-sm text-slate-800 truncate">
                Dr. {currentUser.name}
              </p>

              <p className="text-xs text-slate-500 truncate">
                {currentUser.email}
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 min-w-0">
        {/* Header */}
        <header className="bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
                Availability
              </h1>

              <p className="text-sm text-slate-500 mt-1">
                Manage your consultation days and time slots
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden sm:block text-right">
                <p className="text-sm font-semibold text-slate-800">
                  Dr. {currentUser.name}
                </p>

                <p className="text-xs text-slate-500">
                  {currentUser.email}
                </p>
              </div>

              <Avatar name={currentUser.name} />
            </div>
          </div>
        </header>

        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
          {/* Alerts */}
          {error && (
            <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {message && (
            <div className="mb-6 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
              {message}
            </div>
          )}

          {/* Add Availability */}
          <section className="bg-white rounded-2xl border border-slate-200 shadow-sm">
            <div className="p-5 sm:p-6 border-b border-slate-200">
              <h2 className="text-lg font-bold text-slate-900">
                Add Availability
              </h2>

              <p className="text-sm text-slate-500 mt-1">
                Set when patients can book appointments with you.
              </p>
            </div>

            <div className="p-5 sm:p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {/* Day */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Day
                  </label>

                  <select
                    value={selectedDay}
                    onChange={(e) => {
                      clearMessages();
                      setSelectedDay(e.target.value);
                    }}
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >
                    {DAYS.map((day) => (
                      <option key={day} value={day}>
                        {day}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Start */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Start Time
                  </label>

                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => {
                      clearMessages();
                      setStartTime(e.target.value);
                    }}
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {/* End */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    End Time
                  </label>

                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => {
                      clearMessages();
                      setEndTime(e.target.value);
                    }}
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {/* Duration */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Slot Duration
                  </label>

                  <select
                    value={slotDuration}
                    onChange={(e) => {
                      clearMessages();
                      setSlotDuration(
                        Number(e.target.value)
                      );
                    }}
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >
                    {DURATIONS.map((duration) => (
                      <option
                        key={duration}
                        value={duration}
                      >
                        {duration} minutes
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="rounded-xl bg-blue-50 border border-blue-100 px-4 py-3">
                  <p className="text-xs text-blue-600 font-medium">
                    Slot Preview
                  </p>

                  <p className="text-sm text-blue-900 font-semibold mt-1">
                    {formatTime(startTime)} -{" "}
                    {formatTime(endTime)}
                  </p>

                  <p className="text-xs text-blue-600 mt-1">
                    {slotDuration}-minute appointments
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleAddAvailability}
                  disabled={loading}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold text-sm transition"
                >
                  {loading
                    ? "Adding..."
                    : "Add Availability"}
                </button>
              </div>
            </div>
          </section>

          {/* Existing Availability */}
          <section className="mt-6 bg-white rounded-2xl border border-slate-200 shadow-sm">
            <div className="p-5 sm:p-6 border-b border-slate-200">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Weekly Availability
                  </h2>

                  <p className="text-sm text-slate-500 mt-1">
                    Your active consultation schedule
                  </p>
                </div>

                <span className="inline-flex w-fit px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold">
                  {doctorAvailability.length} Active
                </span>
              </div>
            </div>

            <div className="p-5 sm:p-6">
              {doctorAvailability.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-2xl">
                    ◷
                  </div>

                  <h3 className="mt-4 font-semibold text-slate-800">
                    No availability added
                  </h3>

                  <p className="text-sm text-slate-500 mt-1">
                    Add your consultation schedule above.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {groupedAvailability.map(
                    ({ day, items }) => {
                      if (items.length === 0) {
                        return null;
                      }

                      return (
                        <div
                          key={day}
                          className="border border-slate-200 rounded-xl overflow-hidden"
                        >
                          <div className="bg-slate-50 px-4 py-3 border-b border-slate-200">
                            <h3 className="font-semibold text-slate-800">
                              {day}
                            </h3>
                          </div>

                          <div className="divide-y divide-slate-100">
                            {items.map((item) => (
                              <div
                                key={item.id}
                                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                              >
                                <div className="flex items-center gap-4">
                                  <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                                    ◷
                                  </div>

                                  <div>
                                    <p className="font-semibold text-slate-800">
                                      {formatTime(
                                        item.startTime
                                      )}{" "}
                                      -{" "}
                                      {formatTime(
                                        item.endTime
                                      )}
                                    </p>

                                    <p className="text-sm text-slate-500 mt-1">
                                      {item.slotDuration}
                                      -minute slots
                                    </p>
                                  </div>
                                </div>

                                <button
                                  type="button"
                                  onClick={() =>
                                    handleRemove(item)
                                  }
                                  className="w-full sm:w-auto px-4 py-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-sm font-medium transition"
                                >
                                  Remove
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    }
                  )}
                </div>
              )}
            </div>
          </section>

          {/* Information */}
          <section className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <InfoCard
              title="Flexible Schedule"
              text="Set different working hours for each day."
              icon="◷"
            />

            <InfoCard
              title="Patient Booking"
              text="Patients can select available time slots."
              icon="✓"
            />

            <InfoCard
              title="Easy Management"
              text="Update or remove your availability anytime."
              icon="⚙"
            />
          </section>
        </div>
      </main>
    </div>
  );
}

/* =========================
   Sidebar Link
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
      className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition ${
        active
          ? "bg-blue-50 text-blue-700"
          : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
      }`}
    >
      <span className="w-5 text-center">
        {icon}
      </span>

      <span>{label}</span>
    </Link>
  );
}

/* =========================
   Avatar
========================= */

function Avatar({ name }: { name?: string }) {
  const initial =
    name?.charAt(0)?.toUpperCase() || "D";

  return (
    <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">
      {initial}
    </div>
  );
}

/* =========================
   Info Card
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
    <div className="bg-white border border-slate-200 rounded-xl p-5">
      <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
        {icon}
      </div>

      <h3 className="font-semibold text-slate-800">
        {title}
      </h3>

      <p className="text-sm text-slate-500 mt-1">
        {text}
      </p>
    </div>
  );
}

/* =========================
   Get Next Date
========================= */

function getNextDateForDay(day: string): string {
  const dayIndex: Record<string, number> = {
    Sunday: 0,
    Monday: 1,
    Tuesday: 2,
    Wednesday: 3,
    Thursday: 4,
    Friday: 5,
    Saturday: 6,
  };

  const targetDay = dayIndex[day];

  if (targetDay === undefined) {
    return formatDateForSlot(new Date());
  }

  const today = new Date();

  const currentDay = today.getDay();

  let difference = targetDay - currentDay;

  if (difference < 0) {
    difference += 7;
  }

  const result = new Date(today);

  result.setDate(
    today.getDate() + difference
  );

  return formatDateForSlot(result);
}

/* =========================
   Date Formatter
========================= */

function formatDateForSlot(date: Date): string {
  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1
  ).padStart(2, "0");

  const day = String(
    date.getDate()
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

/* =========================
   Minutes → Time
========================= */

function minutesToTime(
  totalMinutes: number
): string {
  const safeMinutes = Math.max(
    0,
    Math.min(totalMinutes, 1439)
  );

  const hours = Math.floor(
    safeMinutes / 60
  );

  const minutes =
    safeMinutes % 60;

  return `${String(hours).padStart(
    2,
    "0"
  )}:${String(minutes).padStart(2, "0")}`;
}