
"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Bell,
  CalendarDays,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  Clock3,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Pill,
  Plus,
  Settings,
  ShieldCheck,
  Stethoscope,
  UserRound,
  Users,
  Video,
} from "lucide-react";

import { useAuth } from "../../../Context/AuthContext";
import { useAppointments } from "../../../Context/AppointmentContext";

export default function DoctorDashboardPage() {
  const router = useRouter();
  const { currentUser, logout } = useAuth();
  const { appointments } = useAppointments();

  useEffect(() => {
    if (!currentUser) {
      router.push("/doctor-login");
      return;
    }

    if (currentUser.role !== "doctor") {
      router.push("/doctor-login");
    }
  }, [currentUser, router]);

  const doctorAppointments = useMemo(() => {
    if (!currentUser || currentUser.role !== "doctor") {
      return [];
    }

    return appointments.filter(
      (appointment) => appointment.doctorId === currentUser.id
    );
  }, [appointments, currentUser]);

  const stats = useMemo(() => {
    const today = new Date().toISOString().split("T")[0];

    const todaysAppointments = doctorAppointments.filter(
      (appointment) =>
        appointment.date === today &&
        appointment.status !== "cancelled" &&
        appointment.status !== "rejected"
    ).length;

    const upcomingAppointments = doctorAppointments.filter(
      (appointment) =>
        appointment.date >= today &&
        appointment.status === "confirmed"
    ).length;

    const completedAppointments = doctorAppointments.filter(
      (appointment) => appointment.status === "completed"
    ).length;

    const uniquePatients = new Set(
      doctorAppointments.map((appointment) => appointment.patientId)
    ).size;

    return {
      todaysAppointments,
      upcomingAppointments,
      completedAppointments,
      uniquePatients,
    };
  }, [doctorAppointments]);

  const upcomingAppointments = useMemo(() => {
    const today = new Date().toISOString().split("T")[0];

    return doctorAppointments
      .filter(
        (appointment) =>
          appointment.date >= today &&
          appointment.status !== "cancelled" &&
          appointment.status !== "rejected" &&
          appointment.status !== "completed"
      )
      .sort((a, b) => {
        const first = new Date(
          `${a.date}T${a.startTime || "00:00"}`
        ).getTime();

        const second = new Date(
          `${b.date}T${b.startTime || "00:00"}`
        ).getTime();

        return first - second;
      })
      .slice(0, 4);
  }, [doctorAppointments]);

  if (!currentUser || currentUser.role !== "doctor") {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="bg-white px-8 py-7 rounded-2xl shadow-lg border border-slate-200 text-center">
          <div className="w-12 h-12 mx-auto rounded-xl bg-blue-50 flex items-center justify-center mb-4">
            <Activity className="w-6 h-6 text-blue-600" />
          </div>

          <p className="text-slate-600 font-medium">
            Loading dashboard...
          </p>
        </div>
      </div>
    );
  }

  const doctorName = currentUser.name || "Doctor";
  const firstLetter = doctorName.charAt(0).toUpperCase();

  const handleLogout = () => {
    logout();
    router.push("/doctor-login");
  };

  return (
    <div className="min-h-screen bg-[#f7faff] text-slate-900 flex">

      {/* =====================================================
          SIDEBAR
      ===================================================== */}

      <aside className="hidden lg:flex w-[270px] bg-white border-r border-slate-200 flex-col sticky top-0 h-screen">

        {/* BRAND */}

        <div className="h-[88px] px-6 flex items-center border-b border-slate-100">

          <div className="w-11 h-11 rounded-2xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-200">
            <Stethoscope className="w-6 h-6 text-white" />
          </div>

          <div className="ml-3">
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
              SCHEDULA
            </h1>

            <p className="text-[10px] font-semibold tracking-[0.18em] text-blue-600 uppercase">
              Healthcare Platform
            </p>
          </div>

        </div>

        {/* PROFILE MINI */}

        <div className="px-4 pt-5">

          <div className="rounded-2xl bg-gradient-to-br from-blue-50 to-slate-50 border border-blue-100 p-4">

            <div className="flex items-center gap-3">

              <div className="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold shadow-md">
                {firstLetter}
              </div>

              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900 truncate">
                  Dr. {doctorName}
                </p>

                <p className="text-xs text-slate-500 truncate">
                  Medical Professional
                </p>
              </div>

            </div>

            <div className="mt-3 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-[11px] font-semibold text-emerald-600">
                Online & Available
              </span>
            </div>

          </div>

        </div>

        {/* NAVIGATION */}

        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">

          <p className="px-3 mb-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
            Main Menu
          </p>

          <SidebarLink
            href="/doctor/dashboard"
            icon={<LayoutDashboard className="w-[18px] h-[18px]" />}
            label="Dashboard"
            active
          />

          <SidebarLink
            href="/doctor/dashboard/appointments"
            icon={<CalendarDays className="w-[18px] h-[18px]" />}
            label="Appointments"
          />

          <SidebarLink
            href="/doctor/dashboard/patients"
            icon={<Users className="w-[18px] h-[18px]" />}
            label="Patients"
          />

          <SidebarLink
            href="/doctor/dashboard/availability"
            icon={<Clock3 className="w-[18px] h-[18px]" />}
            label="Availability"
          />

          <SidebarLink
            href="/doctor/dashboard/prescriptions"
            icon={<Pill className="w-[18px] h-[18px]" />}
            label="Prescriptions"
          />

          <SidebarLink
            href="/doctor/dashboard/calendar"
            icon={<CalendarClock className="w-[18px] h-[18px]" />}
            label="Calendar"
          />

          <SidebarLink
            href="/doctor/dashboard/profile"
            icon={<UserRound className="w-[18px] h-[18px]" />}
            label="Profile"
          />

          <div className="pt-5 mt-5 border-t border-slate-100">

            <p className="px-3 mb-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
              Account
            </p>

            <SidebarLink
              href="/doctor/dashboard/profile"
              icon={<Settings className="w-[18px] h-[18px]" />}
              label="Settings"
            />

          </div>

        </nav>

        {/* LOGOUT */}

        <div className="p-4 border-t border-slate-100">

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-500 hover:text-red-600 hover:bg-red-50 transition-all duration-200"
          >
            <LogOut className="w-[18px] h-[18px]" />
            <span className="text-sm font-semibold">
              Sign out
            </span>
          </button>

          <div className="mt-4 flex items-center justify-center gap-2 text-[10px] text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5" />
            Secure Healthcare Portal
          </div>

        </div>

      </aside>

      {/* =====================================================
          MAIN
      ===================================================== */}

      <main className="flex-1 min-w-0">

        {/* HEADER */}

        <header className="h-[82px] bg-white/90 backdrop-blur-xl border-b border-slate-200 flex items-center justify-between px-4 md:px-7 sticky top-0 z-30">

          <div className="flex items-center gap-3">

            <button className="lg:hidden w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-blue-50">
              <Menu className="w-5 h-5" />
            </button>

            <div>
              <p className="text-xs font-semibold text-blue-600 uppercase tracking-wider">
                Schedula Healthcare
              </p>

              <h2 className="text-lg md:text-xl font-bold text-slate-900">
                Doctor Dashboard
              </h2>
            </div>

          </div>

          <div className="flex items-center gap-3">

            <Link
              href="/doctor/dashboard/notifications"
              className="relative w-10 h-10 rounded-xl border border-slate-200 bg-white flex items-center justify-center text-slate-500 hover:text-blue-600 hover:bg-blue-50 hover:border-blue-200 transition-all"
            >
              <Bell className="w-[18px] h-[18px]" />

              <span className="absolute top-2 right-2 w-2 h-2 bg-blue-600 rounded-full border-2 border-white" />
            </Link>

            <div className="hidden sm:block h-8 w-px bg-slate-200" />

            <div className="flex items-center gap-3">

              <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold shadow-md shadow-blue-100">
                {firstLetter}
              </div>

              <div className="hidden md:block">
                <p className="text-sm font-bold text-slate-900">
                  Dr. {doctorName}
                </p>

                <p className="text-xs text-slate-500">
                  {currentUser.email}
                </p>
              </div>

            </div>

          </div>

        </header>

        {/* CONTENT */}

        <div className="p-4 md:p-7 xl:p-8 max-w-[1500px] mx-auto">

          {/* =================================================
              WELCOME HERO
          ================================================= */}

          <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-blue-700 via-blue-600 to-cyan-600 text-white shadow-xl shadow-blue-100 mb-7">

            <div className="absolute -right-20 -top-28 w-80 h-80 rounded-full bg-white/10 blur-3xl" />

            <div className="absolute right-1/4 bottom-[-100px] w-72 h-72 rounded-full bg-cyan-300/10 blur-3xl" />

            <div className="absolute left-1/2 top-0 w-px h-full bg-white/5" />

            <div className="relative p-6 md:p-8 xl:p-9">

              <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-7">

                <div>

                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-blue-50 text-xs font-semibold mb-4">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse" />
                    Practice overview
                  </div>

                  <h1 className="text-2xl md:text-3xl xl:text-4xl font-extrabold tracking-tight">
                    Welcome back, Dr. {doctorName}
                  </h1>

                  <p className="mt-3 text-blue-100 max-w-2xl text-sm md:text-base leading-relaxed">
                    Manage your appointments, patients and clinical
                    workflow from one secure healthcare workspace.
                  </p>

                  <div className="flex flex-wrap gap-3 mt-6">

                    <Link
                      href="/doctor/dashboard/appointments"
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-blue-700 text-sm font-bold shadow-lg hover:bg-blue-50 hover:-translate-y-0.5 transition-all"
                    >
                      <CalendarDays className="w-4 h-4" />
                      View appointments
                      <ArrowRight className="w-4 h-4" />
                    </Link>

                    <Link
                      href="/doctor/dashboard/availability"
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 border border-white/20 text-white text-sm font-semibold hover:bg-white/15 transition-all"
                    >
                      <Clock3 className="w-4 h-4" />
                      Manage availability
                    </Link>

                  </div>

                </div>

                {/* HERO SIDE */}

                <div className="hidden xl:flex w-64 h-40 rounded-3xl bg-white/10 border border-white/15 backdrop-blur-xl items-center justify-center relative">

                  <div className="absolute inset-5 rounded-2xl border border-white/10" />

                  <div className="relative text-center">
                    <div className="w-14 h-14 mx-auto rounded-2xl bg-white flex items-center justify-center shadow-xl">
                      <Stethoscope className="w-7 h-7 text-blue-600" />
                    </div>

                    <p className="mt-3 text-xs font-semibold text-blue-100">
                      Powered by
                    </p>

                    <p className="text-lg font-extrabold tracking-wide">
                      SCHEDULA
                    </p>
                  </div>

                </div>

              </div>

            </div>
          </section>

          {/* =================================================
              STATS
          ================================================= */}

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-7">

            <StatCard
              title="Today's Appointments"
              value={stats.todaysAppointments}
              icon={<CalendarDays className="w-5 h-5" />}
              description="Scheduled for today"
            />

            <StatCard
              title="Upcoming"
              value={stats.upcomingAppointments}
              icon={<CalendarClock className="w-5 h-5" />}
              description="Confirmed appointments"
            />

            <StatCard
              title="Completed Visits"
              value={stats.completedAppointments}
              icon={<CheckCircle2 className="w-5 h-5" />}
              description="Successfully completed"
            />

            <StatCard
              title="Total Patients"
              value={stats.uniquePatients}
              icon={<Users className="w-5 h-5" />}
              description="Unique patients"
            />

          </div>

          {/* =================================================
              LOWER GRID
          ================================================= */}

          <div className="grid grid-cols-1 xl:grid-cols-[1.5fr_1fr] gap-6">

            {/* UPCOMING APPOINTMENTS */}

            <section className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden">

              <div className="p-5 md:p-6 border-b border-slate-100 flex items-center justify-between">

                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                    Schedule
                  </p>

                  <h2 className="text-xl font-bold text-slate-900 mt-1">
                    Upcoming appointments
                  </h2>

                  <p className="text-sm text-slate-500 mt-1">
                    Your next patient consultations
                  </p>
                </div>

                <Link
                  href="/doctor/dashboard/appointments"
                  className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700"
                >
                  View all
                  <ChevronRight className="w-4 h-4" />
                </Link>

              </div>

              <div className="p-4 md:p-5">

                {upcomingAppointments.length === 0 ? (
                  <div className="py-12 text-center">

                    <div className="w-14 h-14 mx-auto rounded-2xl bg-blue-50 flex items-center justify-center mb-4">
                      <CalendarDays className="w-7 h-7 text-blue-500" />
                    </div>

                    <h3 className="font-bold text-slate-900">
                      No upcoming appointments
                    </h3>

                    <p className="text-sm text-slate-500 mt-1">
                      Your schedule is clear for now.
                    </p>

                  </div>
                ) : (
                  <div className="space-y-3">

                    {upcomingAppointments.map((appointment) => (

                      <div
                        key={appointment.id}
                        className="group p-4 rounded-2xl border border-slate-100 hover:border-blue-200 hover:bg-blue-50/40 transition-all duration-200"
                      >

                        <div className="flex items-center gap-4">

                          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
                            <UserRound className="w-5 h-5" />
                          </div>

                          <div className="flex-1 min-w-0">

                            <div className="flex flex-wrap items-center gap-2">

                              <h3 className="font-bold text-slate-900 truncate">
                                {appointment.patientName || "Patient"}
                              </h3>

                              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold uppercase">
                                {appointment.status}
                              </span>

                            </div>

                            <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-slate-500">

                              <span className="inline-flex items-center gap-1.5">
                                <CalendarDays className="w-3.5 h-3.5" />
                                {formatDate(appointment.date)}
                              </span>

                              <span className="inline-flex items-center gap-1.5">
                                <Clock3 className="w-3.5 h-3.5" />
                                {appointment.startTime || "Time not set"}
                              </span>

                            </div>

                          </div>

                          <Link
                            href="/doctor/dashboard/appointments"
                            className="w-9 h-9 rounded-xl border border-slate-200 flex items-center justify-center text-slate-400 group-hover:text-blue-600 group-hover:border-blue-200 group-hover:bg-white transition-all"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </Link>

                        </div>

                      </div>

                    ))}

                  </div>
                )}

              </div>

            </section>

            {/* QUICK ACTIONS */}

            <section className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden">

              <div className="p-5 md:p-6 border-b border-slate-100">

                <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                  Workspace
                </p>

                <h2 className="text-xl font-bold text-slate-900 mt-1">
                  Quick actions
                </h2>

                <p className="text-sm text-slate-500 mt-1">
                  Frequently used tools
                </p>

              </div>

              <div className="p-4 md:p-5 space-y-3">

                <QuickAction
                  href="/doctor/dashboard/appointments"
                  icon={<CalendarDays className="w-5 h-5" />}
                  title="Manage appointments"
                  description="Review, confirm and update visits"
                />

                <QuickAction
                  href="/doctor/dashboard/patients"
                  icon={<Users className="w-5 h-5" />}
                  title="Patient records"
                  description="View your patient information"
                />

                <QuickAction
                  href="/doctor/dashboard/availability"
                  icon={<Clock3 className="w-5 h-5" />}
                  title="Set availability"
                  description="Manage your consultation slots"
                />

                <QuickAction
                  href="/doctor/dashboard/prescriptions"
                  icon={<FileText className="w-5 h-5" />}
                  title="Prescriptions"
                  description="Create and manage prescriptions"
                />

              </div>

            </section>

          </div>

          {/* =================================================
              BOTTOM INFORMATION
          ================================================= */}

          <section className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">

            <InfoCard
              icon={<Video className="w-5 h-5" />}
              title="Online consultations"
              description="Manage virtual patient appointments through Schedula."
            />

            <InfoCard
              icon={<Activity className="w-5 h-5" />}
              title="Practice insights"
              description="Keep track of appointments and patient activity."
            />

            <InfoCard
              icon={<ShieldCheck className="w-5 h-5" />}
              title="Secure workspace"
              description="Your healthcare workflow stays organized and protected."
            />

          </section>

          {/* FOOTER */}

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 py-8 text-xs text-slate-400">

            <div className="flex items-center gap-2">
              <Stethoscope className="w-4 h-4 text-blue-500" />
              <span>
                Schedula Healthcare Platform
              </span>
            </div>

            <span>
              Professional Doctor Portal
            </span>

          </div>

        </div>
      </main>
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
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`group flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
        active
          ? "bg-blue-600 text-white shadow-md shadow-blue-100"
          : "text-slate-500 hover:bg-blue-50 hover:text-blue-700"
      }`}
    >
      <span
        className={`${
          active
            ? "text-white"
            : "text-slate-400 group-hover:text-blue-600"
        }`}
      >
        {icon}
      </span>

      <span>{label}</span>

      {active && (
        <ChevronRight className="w-4 h-4 ml-auto opacity-80" />
      )}
    </Link>
  );
}

/* =========================================================
   STAT CARD
========================================================= */

function StatCard({
  title,
  value,
  icon,
  description,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  description: string;
}) {
  return (
    <div className="group bg-white rounded-2xl border border-slate-200 shadow-sm p-5 hover:-translate-y-1 hover:shadow-lg hover:border-blue-200 transition-all duration-300">

      <div className="flex items-start justify-between">

        <div>
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <p className="text-3xl font-extrabold text-slate-900 mt-2 tracking-tight">
            {value}
          </p>

          <p className="text-xs text-slate-400 mt-1">
            {description}
          </p>
        </div>

        <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all duration-300">
          {icon}
        </div>

      </div>

      <div className="mt-4 h-1 w-full bg-slate-100 rounded-full overflow-hidden">
        <div className="h-full w-2/3 bg-blue-500 rounded-full group-hover:w-full transition-all duration-700" />
      </div>

    </div>
  );
}

/* =========================================================
   QUICK ACTION
========================================================= */

function QuickAction({
  href,
  icon,
  title,
  description,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-4 p-4 rounded-2xl border border-slate-100 hover:border-blue-200 hover:bg-blue-50/50 transition-all duration-200"
    >

      <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all duration-200 flex-shrink-0">
        {icon}
      </div>

      <div className="flex-1 min-w-0">

        <h3 className="text-sm font-bold text-slate-900">
          {title}
        </h3>

        <p className="text-xs text-slate-500 mt-1">
          {description}
        </p>

      </div>

      <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />

    </Link>
  );
}

/* =========================================================
   INFO CARD
========================================================= */

function InfoCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 hover:border-blue-200 hover:shadow-sm transition-all">

      <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
        {icon}
      </div>

      <h3 className="font-bold text-slate-900">
        {title}
      </h3>

      <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">
        {description}
      </p>

    </div>
  );
}

/* =========================================================
   DATE FORMATTER
========================================================= */

function formatDate(date: string) {
  if (!date) {
    return "Date not set";
  }

  try {
    return new Date(`${date}T00:00:00`).toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  } catch {
    return date;
  }
}

