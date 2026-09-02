"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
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
    if (!currentUser || currentUser.role !== "doctor") return [];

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

  if (!currentUser || currentUser.role !== "doctor") {
    return (
      <div className="min-h-screen bg-blue-50 flex items-center justify-center">
        <div className="bg-white px-6 py-5 rounded-xl shadow">
          <p className="text-gray-600">Loading dashboard...</p>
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
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="hidden md:flex w-64 bg-white border-r border-gray-200 flex-col">
        <div className="h-20 flex items-center px-6 border-b border-gray-200">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold text-lg">
            M
          </div>

          <div className="ml-3">
            <h1 className="font-bold text-gray-900">MediCare</h1>
            <p className="text-xs text-gray-500">Doctor Portal</p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <Link
            href="/doctor/dashboard"
            className="flex items-center gap-3 px-4 py-3 rounded-lg bg-blue-50 text-blue-700 font-semibold"
          >
            <span>🏠</span>
            Dashboard
          </Link>

          <Link
            href="/doctor/dashboard/appointments"
            className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-600 hover:bg-blue-50 hover:text-blue-700"
          >
            <span>📅</span>
            Appointments
          </Link>

          <Link
            href="/doctor/dashboard/patients"
            className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-600 hover:bg-blue-50 hover:text-blue-700"
          >
            <span>👥</span>
            Patients
          </Link>

          <Link
            href="/doctor/dashboard/availability"
            className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-600 hover:bg-blue-50 hover:text-blue-700"
          >
            <span>🕐</span>
            Availability
          </Link>

          <Link
            href="/doctor/dashboard/prescriptions"
            className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-600 hover:bg-blue-50 hover:text-blue-700"
          >
            <span>💊</span>
            Prescriptions
          </Link>

          <Link
            href="/doctor/dashboard/profile"
            className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-600 hover:bg-blue-50 hover:text-blue-700"
          >
            <span>👤</span>
            Profile
          </Link>

          <Link
            href="/doctor/dashboard/calendar"
            className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-600 hover:bg-blue-50 hover:text-blue-700"
          >
            <span>🗓️</span>
            Calendar
          </Link>
        </nav>

        <div className="p-4 border-t border-gray-200">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-600 hover:bg-red-50"
          >
            <span>🚪</span>
            Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 min-w-0">
        {/* Header */}
        <header className="h-20 bg-white border-b border-gray-200 flex items-center justify-between px-4 md:px-8">
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-gray-900">
              Doctor Dashboard
            </h2>
            <p className="text-sm text-gray-500 hidden sm:block">
              Manage your appointments and patients
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/doctor/dashboard/notifications"
              className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center hover:bg-blue-50"
            >
              🔔
            </Link>

            <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">
              {firstLetter}
            </div>

            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-gray-900">
                Dr. {doctorName}
              </p>
              <p className="text-xs text-gray-500">{currentUser.email}</p>
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="p-4 md:p-8">
          {/* Welcome */}
          <div className="bg-blue-600 rounded-2xl p-6 md:p-8 text-white mb-8">
            <p className="text-blue-100 text-sm mb-2">Welcome back</p>

            <h1 className="text-2xl md:text-3xl font-bold">
              Dr. {doctorName} 👋
            </h1>

            <p className="mt-2 text-blue-100">
              Here&apos;s what&apos;s happening with your practice today.
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
            <StatCard
              title="Today's Appointments"
              value={stats.todaysAppointments}
              icon="📅"
            />

            <StatCard
              title="Upcoming"
              value={stats.upcomingAppointments}
              icon="🕐"
            />

            <StatCard
              title="Completed"
              value={stats.completedAppointments}
              icon="✅"
            />

            <StatCard
              title="Total Patients"
              value={stats.uniquePatients}
              icon="👥"
            />
          </div>

          {/* Quick Actions */}
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-4">
              Quick Actions
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <QuickAction
                href="/doctor/dashboard/appointments"
                icon="📅"
                title="Appointments"
                description="View and manage appointments"
              />

              <QuickAction
                href="/doctor/dashboard/patients"
                icon="👥"
                title="Patients"
                description="View your patients"
              />

              <QuickAction
                href="/doctor/dashboard/availability"
                icon="🕐"
                title="Availability"
                description="Manage available slots"
              />

              <QuickAction
                href="/doctor/dashboard/prescriptions"
                icon="💊"
                title="Prescriptions"
                description="Create and manage prescriptions"
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

/* ================= EXISTING COMPONENTS ================= */

function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: number;
  icon: string;
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">{title}</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">
            {value}
          </p>
        </div>

        <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-xl">
          {icon}
        </div>
      </div>
    </div>
  );
}

function QuickAction({
  href,
  icon,
  title,
  description,
}: {
  href: string;
  icon: string;
  title: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className="bg-white border border-gray-200 rounded-xl p-5 hover:border-blue-300 hover:shadow-md transition"
    >
      <div className="w-11 h-11 rounded-lg bg-blue-50 flex items-center justify-center text-xl mb-4">
        {icon}
      </div>

      <h3 className="font-semibold text-gray-900">
        {title}
      </h3>

      <p className="text-sm text-gray-500 mt-1">
        {description}
      </p>
    </Link>
  );
}