"use client";

import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Eye,
  Filter,
  Plus,
  Search,
  Stethoscope,
  Trash2,
  Video,
  X,
} from "lucide-react";

import { FormEvent, useEffect, useMemo, useState } from "react";

import { useAuth } from "../../../../Context/AuthContext";
import {
  Appointment,
  AppointmentStatus,
  useAppointments,
} from "../../../../Context/AppointmentContext";

type ConsultationMode = "In clinic" | "Video consultation";

type AppointmentForm = {
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  patientAge: string;
  patientGender: string;
  appointmentDate: string;
  appointmentTime: string;
  mode: ConsultationMode;
  reason: string;
};

const TODAY = "2026-09-02";

const emptyForm: AppointmentForm = {
  patientName: "",
  patientEmail: "",
  patientPhone: "",
  patientAge: "",
  patientGender: "",
  appointmentDate: TODAY,
  appointmentTime: "09:00 AM",
  mode: "In clinic",
  reason: "",
};

function normalizeId(value: unknown) {
  return String(value ?? "")
    .trim()
    .toLowerCase();
}

function formatDate(dateValue: string) {
  if (!dateValue) return "Not available";

  const date = new Date(`${dateValue}T12:00:00`);

  if (Number.isNaN(date.getTime())) {
    return dateValue;
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatBookedDate(value?: string | Date | null) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function getPatientInitials(name?: string) {
  if (!name?.trim()) return "PT";

  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function getAppointmentDate(appointment: Appointment) {
  const app = appointment as Record<string, any>;
  return app.date || app.rescheduledDate || "";
}

function getAppointmentTime(appointment: Appointment) {
  const app = appointment as Record<string, any>;
  return (
    app.startTime ||
    app.rescheduledStartTime ||
    "Not available"
  );
}

function getEndTime(appointment: Appointment) {
  const app = appointment as Record<string, any>;
  return app.endTime || app.rescheduledEndTime || "";
}

function getMode(appointment: Appointment): ConsultationMode {
  const app = appointment as Record<string, any>;
  return app.consultationType === "Video consultation" || app.mode === "Video consultation"
    ? "Video consultation"
    : "In clinic";
}

function statusStyles(status: AppointmentStatus) {
  const styles: Record<AppointmentStatus, string> = {
    pending: "bg-amber-50 text-amber-700 ring-amber-600/20",
    confirmed: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    completed: "bg-blue-50 text-blue-700 ring-blue-600/20",
    cancelled: "bg-rose-50 text-rose-700 ring-rose-600/20",
    rejected: "bg-rose-50 text-rose-700 ring-rose-600/20",
  };

  return styles[status] || "bg-slate-50 text-slate-600 ring-slate-600/20";
}

function StatusPill({ status }: { status: AppointmentStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${statusStyles(
        status
      )}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-b border-slate-100 py-3 last:border-0">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
        {label}
      </p>
      <p className="mt-1 text-sm font-medium text-slate-700">{value}</p>
    </div>
  );
}

function StatCard({
  label,
  number,
  tone,
}: {
  label: string;
  number: number;
  tone: "blue" | "amber" | "emerald" | "purple";
}) {
  const colors = {
    blue: "bg-blue-50 text-blue-600",
    amber: "bg-amber-50 text-amber-600",
    emerald: "bg-emerald-50 text-emerald-600",
    purple: "bg-violet-50 text-violet-600",
  };

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">{label}</p>
        <span
          className={`grid h-9 w-9 place-items-center rounded-xl ${colors[tone]}`}
        >
          <CalendarDays size={17} />
        </span>
      </div>
      <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
        {number}
      </p>
    </article>
  );
}

export default function DoctorAppointmentsPage() {
  const { currentUser } = useAuth();

  const {
    appointments,
    updateAppointmentStatus,
    cancelAppointment,
    addAppointment,
  } = useAppointments();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | AppointmentStatus>("all");
  const [selectedAppointment, setSelectedAppointment] =
    useState<Appointment | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [form, setForm] = useState<AppointmentForm>(emptyForm);

  const doctorAppointments = useMemo(() => {
    if (!currentUser || currentUser.role !== "doctor") {
      return [];
    }

    const doctorId = normalizeId(currentUser.id);

    return appointments
      .filter((appointment) => {
        const appointmentDoctorId = normalizeId(appointment.doctorId);
        return appointmentDoctorId === doctorId;
      })
      .sort((a, b) => {
        const dateA = `${getAppointmentDate(a)} ${getAppointmentTime(a)}`;
        const dateB = `${getAppointmentDate(b)} ${getAppointmentTime(b)}`;
        return dateA.localeCompare(dateB);
      });
  }, [appointments, currentUser]);

  const filteredAppointments = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return doctorAppointments.filter((appointment) => {
      const app = appointment as Record<string, any>;
      const hasMatchingStatus =
        filter === "all" || appointment.status === filter;

      const searchSource = `
        ${appointment.patientName || ""}
        ${app.patientEmail || ""}
        ${appointment.id || ""}
        ${app.reason || ""}
        ${app.symptoms || ""}
        ${app.notes || ""}
      `.toLowerCase();

      return hasMatchingStatus && searchSource.includes(normalizedSearch);
    });
  }, [doctorAppointments, filter, search]);

  const counts = useMemo(
    () => ({
      today: doctorAppointments.filter(
        (item) =>
          getAppointmentDate(item) === TODAY &&
          item.status !== "cancelled" &&
          item.status !== "rejected"
      ).length,

      pending: doctorAppointments.filter((item) => item.status === "pending")
        .length,

      confirmed: doctorAppointments.filter(
        (item) => item.status === "confirmed"
      ).length,

      completed: doctorAppointments.filter(
        (item) => item.status === "completed"
      ).length,
    }),
    [doctorAppointments]
  );

  useEffect(() => {
    if (!selectedAppointment) return;

    const updated = appointments.find(
      (item) => item.id === selectedAppointment.id
    );

    if (updated) {
      setSelectedAppointment(updated);
    } else {
      setSelectedAppointment(null);
    }
  }, [appointments, selectedAppointment]);

  function updateStatus(
    id: string,
    status: "confirmed" | "rejected" | "completed" | "cancelled"
  ) {
    updateAppointmentStatus(id, status);

    setSelectedAppointment((current) =>
      current?.id === id ? { ...current, status } : current
    );
  }

  function handleCancel(id: string) {
    cancelAppointment(id);

    setSelectedAppointment((current) =>
      current?.id === id ? { ...current, status: "cancelled" } : current
    );
  }

  function saveAppointment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!currentUser || currentUser.role !== "doctor") {
      return;
    }

    const userObj = currentUser as Record<string, any>;
    const now = new Date().toISOString();

    const appointmentData: Record<string, any> = {
      appointmentNumber: `APT-${new Date().getFullYear()}-${String(
        doctorAppointments.length + 1
      ).padStart(4, "0")}`,
      patientId: `manual_${Date.now()}`,
      patientName: form.patientName.trim(),
      patientEmail: form.patientEmail.trim(),
      patientPhone: form.patientPhone.trim(),
      patientAge: Number(form.patientAge) || 0,
      patientGender: form.patientGender || "Not specified",
      doctorId: normalizeId(currentUser.id),
      doctorName: currentUser.name,
      doctor: currentUser.name,
      specialty: userObj.specialty || "General Physician",
      doctorSpecialty: userObj.specialty || "General Physician",
      date: form.appointmentDate,
      startTime: form.appointmentTime,
      endTime: "",
      consultationType: form.mode,
      reason: form.reason.trim(),
      symptoms: form.reason.trim(),
      notes: "",
      status: "confirmed",
      createdAt: now,
      updatedAt: now,
    };

    if (typeof addAppointment === "function") {
      // TypeScript type enforcement bypass using "as any"
      (addAppointment as any)(appointmentData);
    }

    setForm(emptyForm);
    setIsAddModalOpen(false);
  }

  const filterOptions: Array<{
    key: "all" | AppointmentStatus;
    label: string;
  }> = [
    { key: "all", label: `All (${doctorAppointments.length})` },
    { key: "confirmed", label: `Confirmed (${counts.confirmed})` },
    { key: "pending", label: `Pending (${counts.pending})` },
    { key: "completed", label: `Completed (${counts.completed})` },
    {
      key: "cancelled",
      label: `Cancelled (${
        doctorAppointments.filter((item) => item.status === "cancelled").length
      })`,
    },
  ];

  if (!currentUser) {
    return (
      <main className="min-h-screen bg-slate-50 grid place-items-center">
        <div className="rounded-2xl bg-white px-6 py-5 shadow-sm border border-slate-200">
          <p className="text-sm text-slate-500">
            Loading doctor appointments...
          </p>
        </div>
      </main>
    );
  }

  if (currentUser.role !== "doctor") {
    return (
      <main className="min-h-screen bg-slate-50 grid place-items-center">
        <div className="rounded-2xl bg-white px-6 py-5 shadow-sm border border-slate-200">
          <p className="text-sm text-red-500">Please login as a doctor.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-7 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="mb-2 text-sm font-semibold text-blue-600">
              DOCTOR PORTAL
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Appointments
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              View, confirm and manage your patient consultations.
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Doctor ID: {currentUser.id}
            </p>
          </div>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <Plus size={17} />
            New appointment
          </button>
        </header>

        <section className="mb-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard
            label="Today's appointments"
            number={counts.today}
            tone="blue"
          />
          <StatCard
            label="Pending requests"
            number={counts.pending}
            tone="amber"
          />
          <StatCard
            label="Confirmed"
            number={counts.confirmed}
            tone="emerald"
          />
          <StatCard
            label="Completed"
            number={counts.completed}
            tone="purple"
          />
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 p-4 sm:p-5">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative max-w-md flex-1">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  size={17}
                />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search patient, reason or appointment ID"
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                />
              </div>

              <div className="flex items-center gap-2 text-sm text-slate-500">
                <Filter size={16} />
                {filteredAppointments.length} result
                {filteredAppointments.length === 1 ? "" : "s"}
              </div>
            </div>

            <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
              {filterOptions.map((option) => (
                <button
                  key={option.key}
                  onClick={() => setFilter(option.key)}
                  className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition ${
                    filter === option.key
                      ? "bg-blue-50 text-blue-700"
                      : "bg-slate-50 text-slate-500 hover:bg-slate-100"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-[930px] w-full text-left">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Patient</th>
                  <th className="px-5 py-3.5 font-semibold">Date & time</th>
                  <th className="px-5 py-3.5 font-semibold">Visit</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredAppointments.map((appointment) => {
                  const app = appointment as Record<string, any>;
                  const patientName = appointment.patientName || "Patient";
                  const initials = getPatientInitials(patientName);
                  const mode = getMode(appointment);

                  return (
                    <tr
                      key={appointment.id}
                      className="transition hover:bg-slate-50/70"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <span className="grid h-10 w-10 place-items-center rounded-full bg-blue-50 text-xs font-bold text-blue-600">
                            {initials}
                          </span>
                          <div>
                            <p className="font-semibold text-slate-800">
                              {patientName}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-500">
                              {appointment.id}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold text-slate-700">
                          {formatDate(getAppointmentDate(appointment))}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                          <Clock3 size={12} />
                          {getAppointmentTime(appointment)}
                          {getEndTime(appointment) &&
                            ` - ${getEndTime(appointment)}`}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="flex items-center gap-1.5 text-sm text-slate-700">
                          {mode === "Video consultation" ? (
                            <Video size={14} className="text-blue-500" />
                          ) : (
                            <Stethoscope size={14} className="text-blue-500" />
                          )}
                          {mode}
                        </p>
                        <p className="mt-1 max-w-48 truncate text-xs text-slate-500">
                          {app.reason ||
                            app.symptoms ||
                            "No reason provided"}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <StatusPill status={appointment.status} />
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            title="View details"
                            onClick={() => setSelectedAppointment(appointment)}
                            className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                          >
                            <Eye size={15} />
                          </button>

                          {appointment.status === "pending" && (
                            <button
                              title="Confirm appointment"
                              onClick={() =>
                                updateStatus(appointment.id, "confirmed")
                              }
                              className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-600"
                            >
                              <Check size={15} />
                            </button>
                          )}

                          {(appointment.status === "pending" ||
                            appointment.status === "confirmed") && (
                            <button
                              title="Cancel appointment"
                              onClick={() => handleCancel(appointment.id)}
                              className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                            >
                              <Trash2 size={15} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {!filteredAppointments.length && (
                  <tr>
                    <td colSpan={5} className="px-5 py-16 text-center">
                      <CalendarDays
                        className="mx-auto mb-3 text-slate-300"
                        size={30}
                      />
                      <p className="font-medium text-slate-600">
                        No appointments found
                      </p>
                      <p className="mt-1 text-sm text-slate-400">
                        Patient appointments will appear here when they book
                        with you.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <footer className="flex items-center justify-between border-t border-slate-100 px-5 py-3.5 text-xs text-slate-500">
            <span>
              Showing {filteredAppointments.length} of{" "}
              {doctorAppointments.length} appointments
            </span>

            <div className="flex gap-1">
              <button
                className="grid h-7 w-7 place-items-center rounded border border-slate-200"
                disabled
              >
                <ChevronLeft size={14} />
              </button>
              <button
                className="grid h-7 w-7 place-items-center rounded border border-slate-200"
                disabled
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </footer>
        </section>
      </div>

      {selectedAppointment && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/30"
          role="dialog"
          aria-modal="true"
          onMouseDown={() => setSelectedAppointment(null)}
        >
          <aside
            className="h-full w-full max-w-xl overflow-y-auto bg-white shadow-2xl"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="sticky top-0 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                  Appointment details
                </p>
                <h2 className="mt-1 text-xl font-bold text-slate-900">
                  {selectedAppointment.id}
                </h2>
              </div>

              <button
                onClick={() => setSelectedAppointment(null)}
                className="grid h-9 w-9 place-items-center rounded-lg bg-slate-100 text-slate-600 transition hover:bg-slate-200"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6">
              {(() => {
                const selApp = selectedAppointment as Record<string, any>;
                const userObj = currentUser as Record<string, any>;
                return (
                  <>
                    <div className="mb-6 flex items-center gap-3 rounded-2xl bg-blue-50 p-4">
                      <span className="grid h-12 w-12 place-items-center rounded-full bg-blue-600 font-bold text-white">
                        {getPatientInitials(selectedAppointment.patientName)}
                      </span>

                      <div>
                        <h3 className="font-bold text-slate-900">
                          {selectedAppointment.patientName || "Patient"}
                        </h3>
                        <p className="mt-1 text-sm text-slate-500">
                          {selApp.patientAge ?? "—"} years ·{" "}
                          {selApp.patientGender || "Not specified"}
                        </p>
                      </div>

                      <div className="ml-auto">
                        <StatusPill status={selectedAppointment.status} />
                      </div>
                    </div>

                    <div className="grid gap-x-7 sm:grid-cols-2">
                      <div>
                        <DetailRow
                          label="Patient ID"
                          value={selApp.patientId || "Not available"}
                        />
                        <DetailRow
                          label="Patient name"
                          value={selectedAppointment.patientName || "Not available"}
                        />
                        <DetailRow
                          label="Appointment date"
                          value={formatDate(getAppointmentDate(selectedAppointment))}
                        />
                        <DetailRow
                          label="Appointment time"
                          value={`${getAppointmentTime(selectedAppointment)}${
                            getEndTime(selectedAppointment)
                              ? ` - ${getEndTime(selectedAppointment)}`
                              : ""
                          }`}
                        />
                        <DetailRow
                          label="Consultation type"
                          value={getMode(selectedAppointment)}
                        />
                        <DetailRow
                          label="Reason"
                          value={
                            selApp.reason ||
                            selApp.symptoms ||
                            "No reason provided"
                          }
                        />
                      </div>

                      <div>
                        <DetailRow
                          label="Email address"
                          value={selApp.patientEmail || "Not available"}
                        />
                        <DetailRow
                          label="Phone number"
                          value={selApp.patientPhone || "Not available"}
                        />
                        <DetailRow
                          label="Doctor"
                          value={
                            selApp.doctorName ||
                            selApp.doctor ||
                            currentUser.name
                          }
                        />
                        <DetailRow
                          label="Specialty"
                          value={
                            selApp.doctorSpecialty ||
                            selApp.specialty ||
                            userObj.specialty ||
                            "General Physician"
                          }
                        />
                        <DetailRow
                          label="Booked On"
                          value={formatBookedDate(selApp.createdAt)}
                        />
                        <DetailRow
                          label="Notes"
                          value={selApp.notes || "No notes provided"}
                        />
                      </div>
                    </div>
                  </>
                );
              })()}

              <div className="mt-7 flex flex-wrap gap-2 border-t border-slate-100 pt-5">
                {selectedAppointment.status === "pending" && (
                  <button
                    onClick={() =>
                      updateStatus(selectedAppointment.id, "confirmed")
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
                  >
                    <Check size={16} /> Confirm Appointment
                  </button>
                )}

                {(selectedAppointment.status === "pending" ||
                  selectedAppointment.status === "confirmed") && (
                  <button
                    onClick={() =>
                      updateStatus(selectedAppointment.id, "completed")
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
                  >
                    Mark Completed
                  </button>
                )}

                {(selectedAppointment.status === "pending" ||
                  selectedAppointment.status === "confirmed") && (
                  <button
                    onClick={() => handleCancel(selectedAppointment.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-100"
                  >
                    <Trash2 size={16} /> Cancel Appointment
                  </button>
                )}
              </div>
            </div>
          </aside>
        </div>
      )}

      {isAddModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-lg font-bold text-slate-900">
                New Manual Appointment
              </h2>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="grid h-8 w-8 place-items-center rounded-lg bg-slate-100 text-slate-500 hover:bg-slate-200"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={saveAppointment} className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-500">
                    Patient Name
                  </label>
                  <input
                    required
                    type="text"
                    value={form.patientName}
                    onChange={(e) =>
                      setForm({ ...form, patientName: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-500">
                    Phone
                  </label>
                  <input
                    required
                    type="tel"
                    value={form.patientPhone}
                    onChange={(e) =>
                      setForm({ ...form, patientPhone: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-semibold uppercase text-slate-500">
                    Email
                  </label>
                  <input
                    type="email"
                    value={form.patientEmail}
                    onChange={(e) =>
                      setForm({ ...form, patientEmail: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-500">
                    Age
                  </label>
                  <input
                    type="number"
                    value={form.patientAge}
                    onChange={(e) =>
                      setForm({ ...form, patientAge: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-500">
                    Date
                  </label>
                  <input
                    required
                    type="date"
                    value={form.appointmentDate}
                    onChange={(e) =>
                      setForm({ ...form, appointmentDate: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-500">
                    Time Slot
                  </label>
                  <input
                    required
                    type="text"
                    value={form.appointmentTime}
                    onChange={(e) =>
                      setForm({ ...form, appointmentTime: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500">
                  Consultation Mode
                </label>
                <select
                  value={form.mode}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      mode: e.target.value as ConsultationMode,
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
                >
                  <option value="In clinic">In clinic</option>
                  <option value="Video consultation">Video consultation</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500">
                  Reason for visit
                </label>
                <textarea
                  rows={2}
                  value={form.reason}
                  onChange={(e) =>
                    setForm({ ...form, reason: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Create Appointment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}