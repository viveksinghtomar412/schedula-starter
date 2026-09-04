"use client";

import React, {
  FormEvent,
  useEffect,
  useMemo,
  useState,
} from "react";

import Link from "next/link";

import {
  Activity,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Eye,
  Filter,
  LayoutDashboard,
  Menu,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  Stethoscope,
  Trash2,
  UserRound,
  Users,
  Video,
  X,
  LogOut,
  Mail,
  Phone,
  User,
  CalendarCheck2,
  CircleCheck,
  AlertCircle,
} from "lucide-react";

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

type RescheduleForm = {
  appointmentDate: string;
  appointmentTime: string;
  endTime: string;
  reason: string;
};

/* =========================================================
   DATE HELPERS
========================================================= */

function getTodayString() {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

const TODAY = getTodayString();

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

const emptyRescheduleForm: RescheduleForm = {
  appointmentDate: TODAY,
  appointmentTime: "09:00 AM",
  endTime: "",
  reason: "",
};

/* =========================================================
   HELPERS
========================================================= */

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

  return app.rescheduledDate || app.date || "";
}

function getAppointmentTime(appointment: Appointment) {
  const app = appointment as Record<string, any>;

  return (
    app.rescheduledStartTime ||
    app.startTime ||
    "Not available"
  );
}

function getEndTime(appointment: Appointment) {
  const app = appointment as Record<string, any>;

  return app.rescheduledEndTime || app.endTime || "";
}

function isRescheduled(appointment: Appointment) {
  const app = appointment as Record<string, any>;

  return Boolean(
    app.rescheduledDate ||
      app.rescheduledStartTime ||
      app.rescheduledEndTime
  );
}

function getMode(
  appointment: Appointment
): ConsultationMode {
  const app = appointment as Record<string, any>;

  return app.consultationType === "Video consultation" ||
    app.mode === "Video consultation"
    ? "Video consultation"
    : "In clinic";
}

/* =========================================================
   STATUS
========================================================= */

function statusStyles(
  status: AppointmentStatus,
  rescheduled = false
) {
  if (rescheduled) {
    return "bg-violet-50 text-violet-700 ring-violet-600/20";
  }

  const styles: Record<AppointmentStatus, string> = {
    pending:
      "bg-amber-50 text-amber-700 ring-amber-600/20",

    confirmed:
      "bg-emerald-50 text-emerald-700 ring-emerald-600/20",

    completed:
      "bg-blue-50 text-blue-700 ring-blue-600/20",

    cancelled:
      "bg-rose-50 text-rose-700 ring-rose-600/20",

    rejected:
      "bg-rose-50 text-rose-700 ring-rose-600/20",
  };

  return (
    styles[status] ||
    "bg-slate-50 text-slate-600 ring-slate-600/20"
  );
}

function StatusPill({
  status,
  rescheduled = false,
}: {
  status: AppointmentStatus;
  rescheduled?: boolean;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold capitalize ring-1 ring-inset ${statusStyles(
        status,
        rescheduled
      )}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />

      {rescheduled ? "Rescheduled" : status}
    </span>
  );
}

/* =========================================================
   STAT CARD
========================================================= */

function StatCard({
  label,
  number,
  tone,
  icon,
}: {
  label: string;
  number: number;
  tone:
    | "blue"
    | "amber"
    | "emerald"
    | "purple";
  icon: React.ReactNode;
}) {
  const colors = {
    blue: "bg-blue-50 text-blue-600",
    amber: "bg-amber-50 text-amber-600",
    emerald:
      "bg-emerald-50 text-emerald-600",
    purple:
      "bg-violet-50 text-violet-600",
  };

  return (
    <article className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl">
      <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-blue-50 blur-2xl transition-all duration-500 group-hover:bg-blue-100" />

      <div className="relative flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            {label}
          </p>

          <p className="mt-3 text-3xl font-black tracking-tight text-slate-900">
            {number}
          </p>
        </div>

        <span
          className={`grid h-12 w-12 place-items-center rounded-xl ${colors[tone]} transition-transform duration-300 group-hover:scale-110`}
        >
          {icon}
        </span>
      </div>
    </article>
  );
}

/* =========================================================
   DETAIL ROW
========================================================= */

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="border-b border-slate-100 py-3.5 last:border-0">
      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
        {label}
      </p>

      <p className="mt-1 break-words text-sm font-semibold text-slate-700">
        {value}
      </p>
    </div>
  );
}

/* =========================================================
   SIDEBAR LINK
========================================================= */

function SidebarLink({
  href,
  icon,
  label,
  active = false,
  onClick,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`group flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold transition-all duration-200 ${
        active
          ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
          : "text-slate-500 hover:bg-blue-50 hover:text-blue-700"
      }`}
    >
      <span
        className={`transition ${
          active
            ? "text-white"
            : "text-slate-400 group-hover:text-blue-600"
        }`}
      >
        {icon}
      </span>

      {label}
    </Link>
  );
}

/* =========================================================
   MAIN PAGE
========================================================= */

export default function DoctorAppointmentsPage() {
  const { currentUser } = useAuth();

  const {
    appointments,
    updateAppointmentStatus,
    cancelAppointment,
    addAppointment,
    rescheduleAppointment,
  } = useAppointments();

  const [search, setSearch] = useState("");

  const [filter, setFilter] =
    useState<"all" | AppointmentStatus>("all");

  const [selectedAppointment, setSelectedAppointment] =
    useState<Appointment | null>(null);

  const [mobileMenuOpen, setMobileMenuOpen] =
    useState(false);

  const [isAddModalOpen, setIsAddModalOpen] =
    useState(false);

  const [isRescheduleModalOpen, setIsRescheduleModalOpen] =
    useState(false);

  const [reschedulingAppointment, setReschedulingAppointment] =
    useState<Appointment | null>(null);

  const [form, setForm] =
    useState<AppointmentForm>(emptyForm);

  const [rescheduleForm, setRescheduleForm] =
    useState<RescheduleForm>(emptyRescheduleForm);

  const [toast, setToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  /* =========================================================
     TOAST
  ========================================================= */

  function showToast(
    type: "success" | "error",
    message: string
  ) {
    setToast({
      type,
      message,
    });

    window.setTimeout(() => {
      setToast(null);
    }, 3000);
  }

  /* =========================================================
     DOCTOR APPOINTMENTS
  ========================================================= */

  const doctorAppointments = useMemo(() => {
    if (
      !currentUser ||
      currentUser.role !== "doctor"
    ) {
      return [];
    }

    const doctorId = normalizeId(currentUser.id);

    return appointments
      .filter((appointment) => {
        return (
          normalizeId(appointment.doctorId) ===
          doctorId
        );
      })
      .sort((a, b) => {
        const dateA = `${getAppointmentDate(
          a
        )} ${getAppointmentTime(a)}`;

        const dateB = `${getAppointmentDate(
          b
        )} ${getAppointmentTime(b)}`;

        return dateA.localeCompare(dateB);
      });
  }, [appointments, currentUser]);

  /* =========================================================
     FILTER
  ========================================================= */

  const filteredAppointments = useMemo(() => {
    const normalizedSearch =
      search.trim().toLowerCase();

    return doctorAppointments.filter(
      (appointment) => {
        const app =
          appointment as Record<string, any>;

        const hasMatchingStatus =
          filter === "all" ||
          appointment.status === filter;

        const searchSource = `
          ${appointment.patientName || ""}
          ${app.patientEmail || ""}
          ${app.patientPhone || ""}
          ${appointment.id || ""}
          ${app.reason || ""}
          ${app.symptoms || ""}
          ${app.notes || ""}
        `.toLowerCase();

        return (
          hasMatchingStatus &&
          searchSource.includes(
            normalizedSearch
          )
        );
      }
    );
  }, [
    doctorAppointments,
    filter,
    search,
  ]);

  /* =========================================================
     COUNTS
  ========================================================= */

  const counts = useMemo(
    () => ({
      today: doctorAppointments.filter(
        (item) =>
          getAppointmentDate(item) === TODAY &&
          item.status !== "cancelled" &&
          item.status !== "rejected"
      ).length,

      pending: doctorAppointments.filter(
        (item) =>
          item.status === "pending" &&
          !isRescheduled(item)
      ).length,

      confirmed: doctorAppointments.filter(
        (item) =>
          item.status === "confirmed" &&
          !isRescheduled(item)
      ).length,

      completed: doctorAppointments.filter(
        (item) =>
          item.status === "completed"
      ).length,

      rescheduled: doctorAppointments.filter(
        (item) =>
          isRescheduled(item)
      ).length,

      cancelled: doctorAppointments.filter(
        (item) =>
          item.status === "cancelled"
      ).length,

      rejected: doctorAppointments.filter(
        (item) =>
          item.status === "rejected"
      ).length,
    }),
    [doctorAppointments]
  );

  /* =========================================================
     SELECTED APPOINTMENT SYNC
  ========================================================= */

  useEffect(() => {
    if (!selectedAppointment) {
      return;
    }

    const updated = appointments.find(
      (item) =>
        item.id === selectedAppointment.id
    );

    if (updated) {
      setSelectedAppointment(updated);
    } else {
      setSelectedAppointment(null);
    }
  }, [appointments, selectedAppointment]);

  /* =========================================================
     UPDATE STATUS
  ========================================================= */

  function updateStatus(
    id: string,
    status:
      | "confirmed"
      | "rejected"
      | "completed"
      | "cancelled"
  ) {
    updateAppointmentStatus(id, status);

    setSelectedAppointment((current) =>
      current?.id === id
        ? {
            ...current,
            status,
          }
        : current
    );

    const messages = {
      confirmed:
        "Appointment confirmed successfully.",
      rejected:
        "Appointment rejected.",
      completed:
        "Appointment marked as completed.",
      cancelled:
        "Appointment cancelled successfully.",
    };

    showToast(
      status === "cancelled" ||
        status === "rejected"
        ? "error"
        : "success",
      messages[status]
    );
  }

  /* =========================================================
     CANCEL
  ========================================================= */

  function handleCancel(id: string) {
    cancelAppointment(id);

    setSelectedAppointment((current) =>
      current?.id === id
        ? {
            ...current,
            status: "cancelled",
          }
        : current
    );

    showToast(
      "error",
      "Appointment cancelled successfully."
    );
  }

  /* =========================================================
     RESCHEDULE MODAL
  ========================================================= */

  function openRescheduleModal(
    appointment: Appointment
  ) {
    const app =
      appointment as Record<string, any>;

    setReschedulingAppointment(
      appointment
    );

    setRescheduleForm({
      appointmentDate:
        app.rescheduledDate ||
        app.date ||
        TODAY,

      appointmentTime:
        app.rescheduledStartTime ||
        app.startTime ||
        "09:00 AM",

      endTime:
        app.rescheduledEndTime ||
        app.endTime ||
        "",

      reason: "",
    });

    setIsRescheduleModalOpen(true);
  }

  /* =========================================================
     HANDLE RESCHEDULE
  ========================================================= */

  function handleReschedule(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!reschedulingAppointment) {
      return;
    }

    if (
      !rescheduleForm.appointmentDate ||
      !rescheduleForm.appointmentTime
    ) {
      showToast(
        "error",
        "Please select date and start time."
      );
      return;
    }

    rescheduleAppointment(
      reschedulingAppointment.id,
      rescheduleForm.appointmentDate,
      rescheduleForm.appointmentTime,
      rescheduleForm.endTime || undefined
    );

    const updatedAppointment: Appointment = {
      ...reschedulingAppointment,

      date:
        rescheduleForm.appointmentDate,

      startTime:
        rescheduleForm.appointmentTime,

      endTime:
        rescheduleForm.endTime || undefined,

      rescheduledDate:
        rescheduleForm.appointmentDate,

      rescheduledStartTime:
        rescheduleForm.appointmentTime,

      rescheduledEndTime:
        rescheduleForm.endTime || undefined,

      status: "pending",

      updatedAt:
        new Date().toISOString(),
    } as Appointment;

    setSelectedAppointment(
      (current) =>
        current?.id ===
        reschedulingAppointment.id
          ? updatedAppointment
          : current
    );

    setIsRescheduleModalOpen(false);

    setReschedulingAppointment(null);

    setRescheduleForm(
      emptyRescheduleForm
    );

    showToast(
      "success",
      "Appointment rescheduled successfully."
    );
  }

  /* =========================================================
     MANUAL APPOINTMENT
     UNLIMITED
  ========================================================= */

  function saveAppointment(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (
      !currentUser ||
      currentUser.role !== "doctor"
    ) {
      return;
    }

    if (!form.patientName.trim()) {
      showToast(
        "error",
        "Please enter patient name."
      );
      return;
    }

    if (!form.patientPhone.trim()) {
      showToast(
        "error",
        "Please enter patient phone."
      );
      return;
    }

    const userObj =
      currentUser as Record<string, any>;

    const now =
      new Date().toISOString();

    const appointmentData: Record<
      string,
      any
    > = {
      id: `manual_${Date.now()}_${Math.random()
        .toString(36)
        .slice(2, 8)}`,

      appointmentNumber: `APT-${new Date().getFullYear()}-${String(
        doctorAppointments.length + 1
      ).padStart(4, "0")}`,

      patientId: `manual_patient_${Date.now()}`,

      patientName:
        form.patientName.trim(),

      patientEmail:
        form.patientEmail.trim(),

      patientPhone:
        form.patientPhone.trim(),

      patientAge:
        Number(form.patientAge) || 0,

      patientGender:
        form.patientGender ||
        "Not specified",

      doctorId:
        normalizeId(currentUser.id),

      doctorName:
        currentUser.name,

      doctor:
        currentUser.name,

      specialty:
        userObj.specialty ||
        "General Physician",

      doctorSpecialty:
        userObj.specialty ||
        "General Physician",

      date:
        form.appointmentDate,

      startTime:
        form.appointmentTime,

      endTime: "",

      consultationType:
        form.mode,

      mode:
        form.mode,

      reason:
        form.reason.trim(),

      symptoms:
        form.reason.trim(),

      notes: "",

      status: "confirmed",

      createdAt: now,

      updatedAt: now,
    };

    addAppointment(
      appointmentData as Appointment
    );

    setForm({
      ...emptyForm,
      appointmentDate: TODAY,
    });

    setIsAddModalOpen(false);

    showToast(
      "success",
      "New appointment created successfully."
    );
  }

  /* =========================================================
     FILTER OPTIONS
  ========================================================= */

  const filterOptions: Array<{
    key:
      | "all"
      | AppointmentStatus;
    label: string;
  }> = [
    {
      key: "all",
      label: `All (${doctorAppointments.length})`,
    },
    {
      key: "confirmed",
      label: `Confirmed (${counts.confirmed})`,
    },
    {
      key: "pending",
      label: `Pending (${counts.pending})`,
    },
    {
      key: "completed",
      label: `Completed (${counts.completed})`,
    },
    {
      key: "cancelled",
      label: `Cancelled (${counts.cancelled})`,
    },
    {
      key: "rejected",
      label: `Rejected (${counts.rejected})`,
    },
  ];

  /* =========================================================
     LOADING
  ========================================================= */

  if (!currentUser) {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-50">
        <div className="rounded-3xl border border-blue-100 bg-white px-8 py-7 shadow-xl">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 animate-pulse place-items-center rounded-xl bg-blue-100">
              <Activity
                size={20}
                className="text-blue-600"
              />
            </div>

            <div>
              <p className="font-bold text-slate-800">
                SCHEDULA
              </p>

              <p className="text-sm text-slate-500">
                Loading Doctor Portal...
              </p>
            </div>
          </div>
        </div>
      </main>
    );
  }

  /* =========================================================
     ROLE CHECK
  ========================================================= */

  if (currentUser.role !== "doctor") {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-50">
        <div className="rounded-3xl border border-rose-100 bg-white px-8 py-7 shadow-xl">
          <div className="flex items-center gap-3">
            <AlertCircle
              className="text-rose-500"
              size={22}
            />

            <p className="font-semibold text-rose-600">
              Please login as a doctor.
            </p>
          </div>
        </div>
      </main>
    );
  }

  const doctor =
    currentUser as Record<string, any>;

  /* =========================================================
     UI
  ========================================================= */

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      {/* =====================================================
          TOAST
      ===================================================== */}

      {toast && (
        <div className="fixed right-4 top-4 z-[200] animate-[slideIn_.3s_ease-out] sm:right-6 sm:top-6">
          <div
            className={`flex min-w-[300px] items-center gap-3 rounded-2xl border bg-white px-4 py-4 shadow-2xl ${
              toast.type === "success"
                ? "border-emerald-100"
                : "border-rose-100"
            }`}
          >
            <div
              className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
                toast.type === "success"
                  ? "bg-emerald-50 text-emerald-600"
                  : "bg-rose-50 text-rose-600"
              }`}
            >
              {toast.type === "success" ? (
                <CircleCheck size={20} />
              ) : (
                <AlertCircle size={20} />
              )}
            </div>

            <div className="flex-1">
              <p className="text-sm font-bold text-slate-800">
                {toast.type === "success"
                  ? "Success"
                  : "Action required"}
              </p>

              <p className="mt-0.5 text-xs text-slate-500">
                {toast.message}
              </p>
            </div>

            <button
              onClick={() =>
                setToast(null)
              }
              className="text-slate-400 hover:text-slate-700"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      {/* =====================================================
          MOBILE TOPBAR
      ===================================================== */}

      <div className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xl lg:hidden">
        <button
          onClick={() =>
            setMobileMenuOpen(true)
          }
          className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-600 transition hover:bg-blue-100"
        >
          <Menu size={20} />
        </button>

        <div className="flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-600/20">
            <Activity size={18} />
          </div>

          <span className="text-lg font-black tracking-tight text-slate-900">
            SCHEDULA
          </span>
        </div>

        <Link
          href="/doctor/dashboard"
          className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-600"
        >
          <LayoutDashboard size={18} />
        </Link>
      </div>

      {/* =====================================================
          MOBILE DRAWER
      ===================================================== */}

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <div
            className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm"
            onClick={() =>
              setMobileMenuOpen(false)
            }
          />

          <aside className="relative h-full w-[285px] bg-white p-5 shadow-2xl">
            <div className="mb-8 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-600 text-white">
                  <Activity size={19} />
                </div>

                <div>
                  <p className="text-lg font-black">
                    SCHEDULA
                  </p>

                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    Doctor Portal
                  </p>
                </div>
              </div>

              <button
                onClick={() =>
                  setMobileMenuOpen(false)
                }
                className="grid h-9 w-9 place-items-center rounded-lg bg-slate-100"
              >
                <X size={17} />
              </button>
            </div>

            <nav className="space-y-1.5">
              <SidebarLink
                href="/doctor/dashboard"
                icon={
                  <LayoutDashboard size={18} />
                }
                label="Dashboard"
                onClick={() =>
                  setMobileMenuOpen(false)
                }
              />

              <SidebarLink
                href="/doctor/dashboard/appointments"
                icon={
                  <CalendarDays size={18} />
                }
                label="Appointments"
                active
                onClick={() =>
                  setMobileMenuOpen(false)
                }
              />

              <SidebarLink
                href="/doctor/dashboard/patients"
                icon={<Users size={18} />}
                label="Patients"
                onClick={() =>
                  setMobileMenuOpen(false)
                }
              />

              <SidebarLink
                href="/doctor/dashboard/availability"
                icon={<Clock3 size={18} />}
                label="Availability"
                onClick={() =>
                  setMobileMenuOpen(false)
                }
              />

              <SidebarLink
                href="/doctor/dashboard/prescriptions"
                icon={
                  <Stethoscope size={18} />
                }
                label="Prescriptions"
                onClick={() =>
                  setMobileMenuOpen(false)
                }
              />

              <SidebarLink
                href="/doctor/dashboard/calendar"
                icon={
                  <CalendarDays size={18} />
                }
                label="Calendar"
                onClick={() =>
                  setMobileMenuOpen(false)
                }
              />

              <SidebarLink
                href="/doctor/dashboard/profile"
                icon={
                  <UserRound size={18} />
                }
                label="Profile"
                onClick={() =>
                  setMobileMenuOpen(false)
                }
              />
            </nav>

            <div className="absolute bottom-5 left-5 right-5 rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-indigo-50 p-4">
              <div className="flex items-center gap-2 text-blue-700">
                <ShieldCheck size={18} />

                <span className="text-xs font-bold">
                  Secure Workspace
                </span>
              </div>

              <p className="mt-1 text-[11px] leading-relaxed text-blue-600/80">
                Your healthcare workflow is securely organized inside SCHEDULA.
              </p>
            </div>
          </aside>
        </div>
      )}

      {/* =====================================================
          DESKTOP SIDEBAR
      ===================================================== */}

      <aside className="fixed bottom-0 left-0 top-0 z-30 hidden w-[270px] border-r border-slate-200 bg-white lg:flex lg:flex-col">
        <div className="flex h-20 items-center border-b border-slate-100 px-6">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-600/20">
              <Activity size={21} />
            </div>

            <div>
              <p className="text-xl font-black tracking-tight text-slate-900">
                SCHEDULA
              </p>

              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
                Doctor Portal
              </p>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-6">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
            Workspace
          </p>

          <nav className="space-y-1.5">
            <SidebarLink
              href="/doctor/dashboard"
              icon={
                <LayoutDashboard size={18} />
              }
              label="Dashboard"
            />

            <SidebarLink
              href="/doctor/dashboard/appointments"
              icon={
                <CalendarDays size={18} />
              }
              label="Appointments"
              active
            />

            <SidebarLink
              href="/doctor/dashboard/patients"
              icon={<Users size={18} />}
              label="Patients"
            />

            <SidebarLink
              href="/doctor/dashboard/availability"
              icon={<Clock3 size={18} />}
              label="Availability"
            />

            <SidebarLink
              href="/doctor/dashboard/prescriptions"
              icon={
                <Stethoscope size={18} />
              }
              label="Prescriptions"
            />

            <SidebarLink
              href="/doctor/dashboard/calendar"
              icon={
                <CalendarDays size={18} />
              }
              label="Calendar"
            />
          </nav>

          <p className="mb-3 mt-8 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
            Account
          </p>

          <nav className="space-y-1.5">
            <SidebarLink
              href="/doctor/dashboard/profile"
              icon={
                <UserRound size={18} />
              }
              label="Profile"
            />

            <SidebarLink
              href="/doctor/dashboard/settings"
              icon={<Settings size={18} />}
              label="Settings"
            />
          </nav>
        </div>

        <div className="border-t border-slate-100 p-4">
          <div className="rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 p-4">
            <div className="flex items-center gap-2">
              <ShieldCheck
                size={17}
                className="text-blue-600"
              />

              <span className="text-xs font-bold text-blue-700">
                Secure Healthcare Portal
              </span>
            </div>

            <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
              SCHEDULA keeps your appointment workflow organized and secure.
            </p>
          </div>

          <div className="mt-4 flex items-center gap-3 rounded-xl p-2">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-blue-600 text-xs font-bold text-white">
              {getPatientInitials(
                currentUser.name
              )}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-800">
                Dr. {currentUser.name}
              </p>

              <p className="truncate text-[11px] text-slate-400">
                {doctor.specialty ||
                  "General Physician"}
              </p>
            </div>

            <button
              title="Sign out"
              className="ml-auto text-slate-400 transition hover:text-rose-500"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* =====================================================
          MAIN
      ===================================================== */}

      <div className="lg:ml-[270px]">
        {/* HEADER */}

        <header className="hidden h-20 items-center justify-between border-b border-slate-200 bg-white px-8 lg:flex">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-blue-600">
              SCHEDULA / Doctor Portal
            </p>

            <h1 className="mt-1 text-lg font-bold text-slate-900">
              Appointment Management
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-2">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />

              <span className="text-xs font-semibold text-emerald-700">
                Secure & Online
              </span>
            </div>

            <Link
              href="/doctor/dashboard"
              className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
            >
              <LayoutDashboard size={17} />
            </Link>
          </div>
        </header>

        <div className="p-4 sm:p-6 lg:p-8">
          {/* =================================================
              HERO
          ================================================= */}

          <section className="relative mb-7 overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-blue-600 to-indigo-700 p-6 text-white shadow-xl shadow-blue-900/10 sm:p-8">
            <div className="absolute -right-20 -top-24 h-64 w-64 rounded-full bg-white/10 blur-3xl" />

            <div className="absolute bottom-[-90px] right-1/3 h-52 w-52 rounded-full bg-indigo-400/20 blur-3xl" />

            <div className="absolute right-10 top-10 hidden opacity-10 lg:block">
              <CalendarCheck2 size={130} />
            </div>

            <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider backdrop-blur">
                  <Activity size={13} />
                  SCHEDULA Healthcare
                </div>

                <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                  Your appointments,
                  <br />
                  <span className="text-blue-100">
                    perfectly organized.
                  </span>
                </h2>

                <p className="mt-3 max-w-xl text-sm leading-6 text-blue-100">
                  Manage patient consultations, confirmations, rescheduling and follow-ups from one professional healthcare workspace.
                </p>
              </div>

              <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
                <button
                  onClick={() =>
                    setIsAddModalOpen(true)
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-blue-700 shadow-lg transition hover:-translate-y-0.5 hover:bg-blue-50"
                >
                  <Plus size={17} />
                  New Appointment
                </button>

                <Link
                  href="/doctor/dashboard/calendar"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20"
                >
                  <CalendarDays size={17} />
                  View Calendar
                </Link>
              </div>
            </div>
          </section>

          {/* =================================================
              INTRO
          ================================================= */}

          <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">
                Appointment Center
              </p>

              <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
                Patient consultations
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Track and manage every appointment connected to your SCHEDULA profile.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-500 shadow-sm">
              Doctor ID:{" "}
              <span className="font-bold text-slate-700">
                {currentUser.id}
              </span>
            </div>
          </div>

          {/* =================================================
              STATS
          ================================================= */}

          <section className="mb-7 grid grid-cols-2 gap-3 xl:grid-cols-5">
            <StatCard
              label="Today's appointments"
              number={counts.today}
              tone="blue"
              icon={
                <CalendarDays size={19} />
              }
            />

            <StatCard
              label="Pending requests"
              number={counts.pending}
              tone="amber"
              icon={<Clock3 size={19} />}
            />

            <StatCard
              label="Confirmed"
              number={counts.confirmed}
              tone="emerald"
              icon={<Check size={19} />}
            />

            <StatCard
              label="Completed"
              number={counts.completed}
              tone="purple"
              icon={<Activity size={19} />}
            />

            <StatCard
              label="Rescheduled"
              number={counts.rescheduled}
              tone="purple"
              icon={
                <RefreshCw size={19} />
              }
            />
          </section>

          {/* =================================================
              TABLE
          ================================================= */}

          <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 p-4 sm:p-5">
              <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <div className="grid h-9 w-9 place-items-center rounded-xl bg-blue-50 text-blue-600">
                      <CalendarDays size={17} />
                    </div>

                    <div>
                      <h3 className="text-sm font-bold text-slate-900">
                        Appointment Directory
                      </h3>

                      <p className="text-xs text-slate-400">
                        {doctorAppointments.length} total appointments
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row">
                  <div className="relative sm:w-[350px]">
                    <Search
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                      size={17}
                    />

                    <input
                      value={search}
                      onChange={(event) =>
                        setSearch(
                          event.target.value
                        )
                      }
                      placeholder="Search patient, ID or reason..."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                    />
                  </div>

                  <div className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-500">
                    <Filter size={15} />
                    {filteredAppointments.length} results
                  </div>
                </div>
              </div>

              <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
                {filterOptions.map(
                  (option) => (
                    <button
                      key={option.key}
                      onClick={() =>
                        setFilter(
                          option.key
                        )
                      }
                      className={`whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                        filter ===
                        option.key
                          ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                          : "bg-slate-50 text-slate-500 hover:bg-blue-50 hover:text-blue-600"
                      }`}
                    >
                      {option.label}
                    </button>
                  )
                )}
              </div>
            </div>

            {/* TABLE */}

            <div className="overflow-x-auto">
              <table className="min-w-[1150px] w-full text-left">
                <thead className="bg-slate-50/80">
                  <tr>
                    <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Patient
                    </th>

                    <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Schedule
                    </th>

                    <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Consultation
                    </th>

                    <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Status
                    </th>

                    <th className="px-6 py-4 text-right text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredAppointments.map(
                    (appointment) => {
                      const app =
                        appointment as Record<
                          string,
                          any
                        >;

                      const patientName =
                        appointment.patientName ||
                        "Patient";

                      const initials =
                        getPatientInitials(
                          patientName
                        );

                      const mode =
                        getMode(
                          appointment
                        );

                      const rescheduled =
                        isRescheduled(
                          appointment
                        );

                      return (
                        <tr
                          key={appointment.id}
                          className="group transition hover:bg-blue-50/30"
                        >
                          {/* PATIENT */}

                          <td className="px-6 py-5">
                            <div className="flex items-center gap-3">
                              <div className="relative">
                                <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-blue-50 to-indigo-100 text-xs font-black text-blue-700">
                                  {initials}
                                </span>

                                <span className="absolute -bottom-1 -right-1 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />
                              </div>

                              <div>
                                <p className="font-bold text-slate-800">
                                  {patientName}
                                </p>

                                <p className="mt-0.5 text-xs text-slate-400">
                                  ID:{" "}
                                  {appointment.id}
                                </p>
                              </div>
                            </div>
                          </td>

                          {/* SCHEDULE */}

                          <td className="px-6 py-5">
                            <div className="flex items-start gap-3">
                              <div className="grid h-9 w-9 place-items-center rounded-lg bg-blue-50 text-blue-600">
                                <CalendarDays size={16} />
                              </div>

                              <div>
                                <p className="text-sm font-bold text-slate-700">
                                  {formatDate(
                                    getAppointmentDate(
                                      appointment
                                    )
                                  )}
                                </p>

                                <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                                  <Clock3 size={12} />

                                  {getAppointmentTime(
                                    appointment
                                  )}

                                  {getEndTime(
                                    appointment
                                  ) &&
                                    ` - ${getEndTime(
                                      appointment
                                    )}`}
                                </p>

                                {rescheduled && (
                                  <p className="mt-1 text-[10px] font-bold uppercase tracking-wide text-violet-600">
                                    Updated schedule
                                  </p>
                                )}
                              </div>
                            </div>
                          </td>

                          {/* CONSULTATION */}

                          <td className="px-6 py-5">
                            <div className="flex items-center gap-2">
                              <span className="grid h-8 w-8 place-items-center rounded-lg bg-slate-100 text-blue-600">
                                {mode ===
                                "Video consultation" ? (
                                  <Video size={15} />
                                ) : (
                                  <Stethoscope size={15} />
                                )}
                              </span>

                              <div>
                                <p className="text-sm font-semibold text-slate-700">
                                  {mode}
                                </p>

                                <p className="mt-0.5 max-w-[180px] truncate text-xs text-slate-400">
                                  {app.reason ||
                                    app.symptoms ||
                                    "No reason provided"}
                                </p>
                              </div>
                            </div>
                          </td>

                          {/* STATUS */}

                          <td className="px-6 py-5">
                            <StatusPill
                              status={
                                appointment.status
                              }
                              rescheduled={
                                rescheduled
                              }
                            />
                          </td>

                          {/* ACTIONS */}

                          <td className="px-6 py-5">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                title="View details"
                                onClick={() =>
                                  setSelectedAppointment(
                                    appointment
                                  )
                                }
                                className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                              >
                                <Eye size={15} />
                              </button>

                              {appointment.status ===
                                "pending" &&
                                !rescheduled && (
                                  <button
                                    title="Confirm appointment"
                                    onClick={() =>
                                      updateStatus(
                                        appointment.id,
                                        "confirmed"
                                      )
                                    }
                                    className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-600"
                                  >
                                    <Check size={15} />
                                  </button>
                                )}

                              {(appointment.status ===
                                "pending" ||
                                appointment.status ===
                                  "confirmed") && (
                                <button
                                  title="Reschedule appointment"
                                  onClick={() =>
                                    openRescheduleModal(
                                      appointment
                                    )
                                  }
                                  className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-600"
                                >
                                  <RefreshCw size={15} />
                                </button>
                              )}

                              {(appointment.status ===
                                "pending" ||
                                appointment.status ===
                                  "confirmed") && (
                                <button
                                  title="Cancel appointment"
                                  onClick={() =>
                                    handleCancel(
                                      appointment.id
                                    )
                                  }
                                  className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                                >
                                  <Trash2 size={15} />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    }
                  )}

                  {!filteredAppointments.length && (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-6 py-20 text-center"
                      >
                        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-blue-50 text-blue-500">
                          <CalendarDays size={25} />
                        </div>

                        <p className="mt-4 font-bold text-slate-700">
                          No appointments found
                        </p>

                        <p className="mx-auto mt-1 max-w-md text-sm text-slate-400">
                          Try changing your search or status filter. Patient appointments will appear here when they book with you.
                        </p>

                        <button
                          onClick={() => {
                            setSearch("");
                            setFilter("all");
                          }}
                          className="mt-4 rounded-xl bg-blue-50 px-4 py-2 text-xs font-bold text-blue-600 hover:bg-blue-100"
                        >
                          Clear filters
                        </button>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* FOOTER */}

            <footer className="flex flex-col gap-3 border-t border-slate-100 px-6 py-4 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
              <span>
                Showing{" "}
                <span className="font-bold text-slate-600">
                  {
                    filteredAppointments.length
                  }
                </span>{" "}
                of{" "}
                <span className="font-bold text-slate-600">
                  {
                    doctorAppointments.length
                  }
                </span>{" "}
                appointments
              </span>

              <div className="flex gap-1">
                <button
                  className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-300"
                  disabled
                >
                  <ChevronLeft size={14} />
                </button>

                <button className="grid h-8 w-8 place-items-center rounded-lg bg-blue-600 text-white">
                  1
                </button>

                <button
                  className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-300"
                  disabled
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </footer>
          </section>

          {/* =================================================
              INFO CARDS
          ================================================= */}

          <section className="mt-6 grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-600">
                <ShieldCheck size={19} />
              </div>

              <h3 className="mt-4 font-bold text-slate-800">
                Secure patient workflow
              </h3>

              <p className="mt-1 text-xs leading-5 text-slate-400">
                Appointment information stays inside your SCHEDULA healthcare workspace.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
                <Video size={19} />
              </div>

              <h3 className="mt-4 font-bold text-slate-800">
                Online consultations
              </h3>

              <p className="mt-1 text-xs leading-5 text-slate-400">
                Easily identify and manage video consultation appointments.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-violet-50 text-violet-600">
                <RefreshCw size={19} />
              </div>

              <h3 className="mt-4 font-bold text-slate-800">
                Flexible scheduling
              </h3>

              <p className="mt-1 text-xs leading-5 text-slate-400">
                Reschedule appointments while keeping the patient workflow updated.
              </p>
            </div>
          </section>

          {/* FOOTER */}

          <footer className="mt-8 flex flex-col gap-2 border-t border-slate-200 py-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {new Date().getFullYear()}{" "}
              <span className="font-bold text-slate-600">
                SCHEDULA
              </span>{" "}
              Healthcare Platform
            </p>

            <p className="flex items-center gap-1.5">
              <ShieldCheck size={13} />
              Secure Doctor Workspace
            </p>
          </footer>
        </div>
      </div>

      {/* =====================================================
          APPOINTMENT DETAILS MODAL
      ===================================================== */}

      {selectedAppointment && (
        <div
          className="fixed inset-0 z-[80] flex justify-end bg-slate-950/50 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onMouseDown={() =>
            setSelectedAppointment(null)
          }
        >
          <aside
            className="h-full w-full max-w-xl overflow-y-auto bg-white shadow-2xl"
            onMouseDown={(event) =>
              event.stopPropagation()
            }
          >
            {/* HEADER */}

            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white/95 px-6 py-5 backdrop-blur">
              <div>
                <div className="flex items-center gap-2">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-blue-50 text-blue-600">
                    <CalendarDays size={17} />
                  </span>

                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-blue-600">
                      SCHEDULA
                    </p>

                    <h2 className="text-lg font-bold text-slate-900">
                      Appointment Details
                    </h2>
                  </div>
                </div>

                <p className="mt-2 text-xs font-medium text-slate-400">
                  {selectedAppointment.id}
                </p>
              </div>

              <button
                onClick={() =>
                  setSelectedAppointment(null)
                }
                className="grid h-9 w-9 place-items-center rounded-xl bg-slate-100 text-slate-500 transition hover:bg-slate-200"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6">
              {(() => {
                const selApp =
                  selectedAppointment as Record<
                    string,
                    any
                  >;

                const userObj =
                  currentUser as Record<
                    string,
                    any
                  >;

                const rescheduled =
                  isRescheduled(
                    selectedAppointment
                  );

                return (
                  <>
                    {/* PATIENT HERO */}

                    <div className="relative mb-6 overflow-hidden rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 p-5">
                      <div className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-blue-200/30 blur-2xl" />

                      <div className="relative flex items-center gap-4">
                        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-blue-600 font-bold text-white shadow-lg shadow-blue-600/20">
                          {getPatientInitials(
                            selectedAppointment.patientName
                          )}
                        </span>

                        <div>
                          <h3 className="font-bold text-slate-900">
                            {selectedAppointment.patientName ||
                              "Patient"}
                          </h3>

                          <p className="mt-1 text-xs text-slate-500">
                            {selApp.patientAge ??
                              "—"}{" "}
                            years ·{" "}
                            {selApp.patientGender ||
                              "Not specified"}
                          </p>
                        </div>

                        <div className="ml-auto">
                          <StatusPill
                            status={
                              selectedAppointment.status
                            }
                            rescheduled={
                              rescheduled
                            }
                          />
                        </div>
                      </div>
                    </div>

                    {/* RESCHEDULE NOTICE */}

                    {rescheduled && (
                      <div className="mb-6 rounded-2xl border border-violet-200 bg-violet-50 p-4">
                        <div className="flex gap-3">
                          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-violet-100 text-violet-600">
                            <RefreshCw size={17} />
                          </span>

                          <div>
                            <p className="font-bold text-violet-800">
                              Appointment Rescheduled
                            </p>

                            <p className="mt-1 text-xs leading-5 text-violet-700">
                              This appointment has a new date or time and is currently waiting for the updated workflow.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* APPOINTMENT INFO */}

                    <div className="mb-6">
                      <div className="mb-2 flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />

                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                          Appointment information
                        </h3>
                      </div>

                      <div className="rounded-2xl border border-slate-200 bg-slate-50/50 px-4">
                        <DetailRow
                          label="Patient ID"
                          value={
                            selApp.patientId ||
                            "Not available"
                          }
                        />

                        <DetailRow
                          label="Patient name"
                          value={
                            selectedAppointment.patientName ||
                            "Not available"
                          }
                        />

                        <DetailRow
                          label="Appointment date"
                          value={formatDate(
                            getAppointmentDate(
                              selectedAppointment
                            )
                          )}
                        />

                        <DetailRow
                          label="Appointment time"
                          value={`${getAppointmentTime(
                            selectedAppointment
                          )}${
                            getEndTime(
                              selectedAppointment
                            )
                              ? ` - ${getEndTime(
                                  selectedAppointment
                                )}`
                              : ""
                          }`}
                        />

                        <DetailRow
                          label="Consultation type"
                          value={getMode(
                            selectedAppointment
                          )}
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
                    </div>

                    {/* CONTACT */}

                    <div className="mb-6">
                      <div className="mb-2 flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-indigo-600" />

                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                          Patient & doctor
                        </h3>
                      </div>

                      <div className="grid gap-x-5 rounded-2xl border border-slate-200 bg-white px-4 sm:grid-cols-2">
                        <DetailRow
                          label="Email address"
                          value={
                            selApp.patientEmail ||
                            "Not available"
                          }
                        />

                        <DetailRow
                          label="Phone number"
                          value={
                            selApp.patientPhone ||
                            "Not available"
                          }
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
                          label="Booked on"
                          value={formatBookedDate(
                            selApp.createdAt
                          )}
                        />

                        <DetailRow
                          label="Notes"
                          value={
                            selApp.notes ||
                            "No notes provided"
                          }
                        />
                      </div>
                    </div>
                  </>
                );
              })()}

              {/* ACTIONS */}

              <div className="border-t border-slate-100 pt-5">
                <p className="mb-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  Appointment actions
                </p>

                <div className="flex flex-wrap gap-2">
                  {selectedAppointment.status ===
                    "pending" &&
                    !isRescheduled(
                      selectedAppointment
                    ) && (
                      <button
                        onClick={() =>
                          updateStatus(
                            selectedAppointment.id,
                            "confirmed"
                          )
                        }
                        className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700"
                      >
                        <Check size={15} />
                        Confirm
                      </button>
                    )}

                  {(selectedAppointment.status ===
                    "pending" ||
                    selectedAppointment.status ===
                      "confirmed") && (
                    <button
                      onClick={() =>
                        openRescheduleModal(
                          selectedAppointment
                        )
                      }
                      className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-violet-700"
                    >
                      <RefreshCw size={15} />
                      Reschedule
                    </button>
                  )}

                  {(selectedAppointment.status ===
                    "pending" ||
                    selectedAppointment.status ===
                      "confirmed") && (
                    <button
                      onClick={() =>
                        updateStatus(
                          selectedAppointment.id,
                          "completed"
                        )
                      }
                      className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-blue-700"
                    >
                      <Check size={15} />
                      Mark Completed
                    </button>
                  )}

                  {(selectedAppointment.status ===
                    "pending" ||
                    selectedAppointment.status ===
                      "confirmed") && (
                    <button
                      onClick={() =>
                        handleCancel(
                          selectedAppointment.id
                        )
                      }
                      className="inline-flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-600 hover:bg-rose-100"
                    >
                      <Trash2 size={15} />
                      Cancel
                    </button>
                  )}

                  <button
                    onClick={() =>
                      setSelectedAppointment(null)
                    }
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* =====================================================
          RESCHEDULE MODAL
      ===================================================== */}

      {isRescheduleModalOpen &&
        reschedulingAppointment && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
            <div className="w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-violet-100 text-violet-600">
                    <RefreshCw size={18} />
                  </div>

                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-violet-600">
                      SCHEDULA
                    </p>

                    <h2 className="text-lg font-bold text-slate-900">
                      Reschedule Appointment
                    </h2>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setIsRescheduleModalOpen(
                      false
                    );
                    setReschedulingAppointment(
                      null
                    );
                  }}
                  className="grid h-9 w-9 place-items-center rounded-xl bg-slate-100 text-slate-500 hover:bg-slate-200"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="mx-6 mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Current appointment
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-2 text-sm font-bold text-slate-700">
                  <span className="text-blue-600">
                    {reschedulingAppointment.patientName ||
                      "Patient"}
                  </span>

                  <span className="text-slate-300">
                    •
                  </span>

                  <CalendarDays
                    size={15}
                    className="text-blue-500"
                  />

                  {formatDate(
                    getAppointmentDate(
                      reschedulingAppointment
                    )
                  )}

                  <Clock3
                    size={14}
                    className="text-blue-500"
                  />

                  {getAppointmentTime(
                    reschedulingAppointment
                  )}
                </div>
              </div>

              <form
                onSubmit={
                  handleReschedule
                }
                className="space-y-5 p-6"
              >
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    New Date
                  </label>

                  <input
                    required
                    type="date"
                    value={
                      rescheduleForm.appointmentDate
                    }
                    min={TODAY}
                    onChange={(event) =>
                      setRescheduleForm({
                        ...rescheduleForm,
                        appointmentDate:
                          event.target.value,
                      })
                    }
                    className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm font-medium text-slate-800 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-50"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      New Start Time
                    </label>

                    <input
                      required
                      type="time"
                      onChange={(event) =>
                        setRescheduleForm({
                          ...rescheduleForm,
                          appointmentTime:
                            event.target.value,
                        })
                      }
                      className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm font-medium text-slate-800 outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-50"
                    />

                    <p className="mt-1.5 text-[10px] text-slate-400">
                      Current:{" "}
                      {
                        rescheduleForm.appointmentTime
                      }
                    </p>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      New End Time
                    </label>

                    <input
                      type="time"
                      onChange={(event) =>
                        setRescheduleForm({
                          ...rescheduleForm,
                          endTime:
                            event.target.value,
                        })
                      }
                      className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm font-medium text-slate-800 outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-50"
                    />

                    <p className="mt-1.5 text-[10px] text-slate-400">
                      Optional
                    </p>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Reason
                  </label>

                  <textarea
                    rows={3}
                    value={
                      rescheduleForm.reason
                    }
                    onChange={(event) =>
                      setRescheduleForm({
                        ...rescheduleForm,
                        reason:
                          event.target.value,
                      })
                    }
                    placeholder="Reason for changing the appointment..."
                    className="mt-2 w-full resize-none rounded-xl border border-slate-200 p-3 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-50"
                  />
                </div>

                <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4">
                  <div className="flex gap-3">
                    <ShieldCheck
                      size={17}
                      className="mt-0.5 shrink-0 text-blue-600"
                    />

                    <p className="text-xs leading-5 text-blue-700">
                      The new appointment date and time will be stored in SCHEDULA and shown in the patient appointment workflow.
                    </p>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setIsRescheduleModalOpen(
                        false
                      );

                      setReschedulingAppointment(
                        null
                      );

                      setRescheduleForm(
                        emptyRescheduleForm
                      );
                    }}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-violet-600/20 hover:bg-violet-700"
                  >
                    <RefreshCw size={15} />
                    Save New Schedule
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      {/* =====================================================
          NEW MANUAL APPOINTMENT MODAL
      ===================================================== */}

      {isAddModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-100 text-blue-600">
                  <Plus size={19} />
                </div>

                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-blue-600">
                    SCHEDULA
                  </p>

                  <h2 className="text-lg font-bold text-slate-900">
                    New Manual Appointment
                  </h2>
                </div>
              </div>

              <button
                onClick={() =>
                  setIsAddModalOpen(false)
                }
                className="grid h-9 w-9 place-items-center rounded-xl bg-slate-100 text-slate-500 hover:bg-slate-200"
              >
                <X size={17} />
              </button>
            </div>

            <form
              onSubmit={saveAppointment}
              className="space-y-5 p-6"
            >
              {/* PATIENT */}

              <div>
                <p className="mb-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  Patient information
                </p>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-500">
                      Patient Name
                    </label>

                    <input
                      required
                      type="text"
                      value={
                        form.patientName
                      }
                      onChange={(e) =>
                        setForm({
                          ...form,
                          patientName:
                            e.target.value,
                        })
                      }
                      placeholder="Enter patient name"
                      className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500">
                      Phone
                    </label>

                    <input
                      required
                      type="tel"
                      value={
                        form.patientPhone
                      }
                      onChange={(e) =>
                        setForm({
                          ...form,
                          patientPhone:
                            e.target.value,
                        })
                      }
                      placeholder="Enter phone number"
                      className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                    />
                  </div>
                </div>

                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-500">
                      Email
                    </label>

                    <input
                      type="email"
                      value={
                        form.patientEmail
                      }
                      onChange={(e) =>
                        setForm({
                          ...form,
                          patientEmail:
                            e.target.value,
                        })
                      }
                      placeholder="patient@email.com"
                      className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500">
                      Age
                    </label>

                    <input
                      type="number"
                      min="0"
                      value={
                        form.patientAge
                      }
                      onChange={(e) =>
                        setForm({
                          ...form,
                          patientAge:
                            e.target.value,
                        })
                      }
                      placeholder="Age"
                      className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                    />
                  </div>
                </div>

                <div className="mt-3">
                  <label className="block text-xs font-bold text-slate-500">
                    Gender
                  </label>

                  <select
                    value={
                      form.patientGender
                    }
                    onChange={(e) =>
                      setForm({
                        ...form,
                        patientGender:
                          e.target.value,
                      })
                    }
                    className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                  >
                    <option value="">
                      Select gender
                    </option>

                    <option value="Male">
                      Male
                    </option>

                    <option value="Female">
                      Female
                    </option>

                    <option value="Other">
                      Other
                    </option>
                  </select>
                </div>
              </div>

              {/* SCHEDULE */}

              <div>
                <p className="mb-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  Appointment schedule
                </p>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-500">
                      Date
                    </label>

                    <input
                      required
                      type="date"
                      value={
                        form.appointmentDate
                      }
                      min={TODAY}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          appointmentDate:
                            e.target.value,
                        })
                      }
                      className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500">
                      Time Slot
                    </label>

                    <input
                      required
                      type="text"
                      value={
                        form.appointmentTime
                      }
                      onChange={(e) =>
                        setForm({
                          ...form,
                          appointmentTime:
                            e.target.value,
                        })
                      }
                      placeholder="09:00 AM"
                      className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                    />
                  </div>
                </div>

                <div className="mt-3">
                  <label className="block text-xs font-bold text-slate-500">
                    Consultation Mode
                  </label>

                  <select
                    value={form.mode}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        mode:
                          e.target
                            .value as ConsultationMode,
                      })
                    }
                    className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                  >
                    <option value="In clinic">
                      In clinic
                    </option>

                    <option value="Video consultation">
                      Video consultation
                    </option>
                  </select>
                </div>
              </div>

              {/* REASON */}

              <div>
                <label className="block text-xs font-bold text-slate-500">
                  Reason for visit
                </label>

                <textarea
                  rows={3}
                  value={form.reason}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      reason:
                        e.target.value,
                    })
                  }
                  placeholder="Describe the reason for consultation..."
                  className="mt-2 w-full resize-none rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                />
              </div>

              {/* INFO */}

              <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex gap-3">
                  <ShieldCheck
                    size={18}
                    className="mt-0.5 shrink-0 text-blue-600"
                  />

                  <div>
                    <p className="text-xs font-bold text-blue-800">
                      SCHEDULA appointment
                    </p>

                    <p className="mt-1 text-xs leading-5 text-blue-600">
                      Manual appointments are created as confirmed appointments and will appear immediately in your appointment directory.
                    </p>
                  </div>
                </div>
              </div>

              {/* BUTTONS */}

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={() =>
                    setIsAddModalOpen(false)
                  }
                  className="rounded-xl border border-slate-200 px-5 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-700"
                >
                  <Plus size={15} />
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