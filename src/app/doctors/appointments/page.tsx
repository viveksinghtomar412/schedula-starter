'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import {
  useAppointments,
  Appointment,
} from '../../../context/AppointmentContext';

interface DoctorToken {
  token: string;
  doctorId: string;
  email: string;
  name: string;
  initials: string;
  specialty?: string;
  phone?: string;
  experienceYears?: string;
  bio?: string;
  loginTime?: string;
}

type FilterStatus =
  | 'ALL'
  | 'PENDING'
  | 'CONFIRMED'
  | 'UPCOMING'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'MISSED';

export default function DoctorAppointmentsPage() {
  const router = useRouter();

  const { appointments, updateStatus } = useAppointments();

  const [doctor, setDoctor] = useState<DoctorToken | null>(null);
  const [selectedApt, setSelectedApt] = useState<Appointment | null>(null);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] =
    useState<FilterStatus>('ALL');

  // =====================================================
  // CHECK DOCTOR LOGIN
  // =====================================================

  useEffect(() => {
    const storedDoctor = localStorage.getItem('doctor_token');

    if (!storedDoctor) {
      router.replace('/doctors/login');
      return;
    }

    try {
      const parsedDoctor: DoctorToken = JSON.parse(storedDoctor);
      setDoctor(parsedDoctor);
    } catch (error) {
      console.error('Invalid doctor token:', error);

      localStorage.removeItem('doctor_token');
      router.replace('/doctors/login');
    }
  }, [router]);

  // =====================================================
  // LOGOUT
  // =====================================================

  const handleLogout = () => {
    localStorage.removeItem('doctor_token');
    router.replace('/doctors/login');
  };

  // =====================================================
  // COUNTS
  // =====================================================

  const totalCount = appointments.length;

  const pendingCount = appointments.filter(
    (apt) => apt.status === 'PENDING'
  ).length;

  const confirmedCount = appointments.filter(
    (apt) =>
      apt.status === 'CONFIRMED' ||
      apt.status === 'UPCOMING'
  ).length;

  const completedCount = appointments.filter(
    (apt) => apt.status === 'COMPLETED'
  ).length;

  const cancelledCount = appointments.filter(
    (apt) => apt.status === 'CANCELLED'
  ).length;

  const missedCount = appointments.filter(
    (apt) => apt.status === 'MISSED'
  ).length;

  // =====================================================
  // FILTER + SEARCH
  // =====================================================

  const filteredAppointments = useMemo(() => {
    const query = search.trim().toLowerCase();

    return appointments.filter((apt) => {
      const matchesStatus =
        statusFilter === 'ALL' ||
        apt.status === statusFilter;

      const matchesSearch =
        !query ||
        apt.patientName?.toLowerCase().includes(query) ||
        apt.patientEmail?.toLowerCase().includes(query) ||
        apt.patientPhone?.toLowerCase().includes(query) ||
        apt.type?.toLowerCase().includes(query) ||
        apt.date?.toLowerCase().includes(query);

      return matchesStatus && matchesSearch;
    });
  }, [appointments, search, statusFilter]);

  // =====================================================
  // STATUS UPDATE
  // =====================================================

  const handleStatusUpdate = (
    id: string,
    status: Appointment['status']
  ) => {
    updateStatus(id, status);

    if (selectedApt?.id === id) {
      setSelectedApt((prev) =>
        prev ? { ...prev, status } : null
      );
    }
  };

  // =====================================================
  // STATUS STYLE
  // =====================================================

  const getStatusStyle = (status: Appointment['status']) => {
    switch (status) {
      case 'PENDING':
        return 'bg-amber-50 text-amber-700 border-amber-200';

      case 'CONFIRMED':
      case 'UPCOMING':
        return 'bg-blue-50 text-blue-700 border-blue-200';

      case 'COMPLETED':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';

      case 'CANCELLED':
        return 'bg-red-50 text-red-600 border-red-200';

      case 'MISSED':
        return 'bg-slate-100 text-slate-600 border-slate-200';

      default:
        return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  };

  // =====================================================
  // LOADING
  // =====================================================

  if (!doctor) {
    return (
      <div className="min-h-screen bg-[#F7F9FC] flex items-center justify-center">
        <div className="text-sm text-slate-500">
          Loading appointments...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F9FC] font-sans">

      {/* =====================================================
          HEADER
      ===================================================== */}

      <header className="bg-white text-slate-800 px-8 py-4 shadow-sm border-b border-slate-200">

        <div className="flex justify-between items-center">

          {/* LOGO */}

          <div className="flex items-center gap-2">

            <span className="text-xl font-bold text-blue-600">
              Schedula
            </span>

            <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded border border-blue-100">
              Doctor Portal
            </span>

          </div>

          {/* RIGHT SIDE */}

          <div className="flex items-center gap-6">

            {/* NAVIGATION */}

            <div className="flex gap-4 text-xs font-semibold">

              <Link
                href="/doctors/dashboard"
                className="text-slate-600 hover:text-blue-600"
              >
                Dashboard
              </Link>

              <Link
                href="/doctors/calendar"
                className="text-slate-600 hover:text-blue-600"
              >
                Calendar
              </Link>

              <Link
                href="/doctors/appointments"
                className="text-blue-600 border-b-2 border-blue-600 pb-1"
              >
                All Appointments
              </Link>

            </div>

            {/* DOCTOR ACCOUNT */}

            <div className="relative">

              <button
                onClick={() =>
                  setShowProfileMenu(!showProfileMenu)
                }
                className="flex items-center gap-2 hover:bg-slate-100 rounded-full px-2 py-1 transition"
              >

                <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold border-2 border-blue-200">
                  {doctor.initials || 'D'}
                </div>

                <div className="text-left hidden sm:block">

                  <p className="text-xs font-semibold text-slate-800">
                    {doctor.name}
                  </p>

                  <p className="text-[10px] text-slate-500">
                    {doctor.email}
                  </p>

                </div>

                <span className="text-slate-500 text-xs">
                  ▾
                </span>

              </button>

              {/* PROFILE DROPDOWN */}

              {showProfileMenu && (
                <div className="absolute right-0 top-12 w-56 bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden z-50">

                  <div className="p-4 border-b border-slate-100">

                    <div className="flex items-center gap-3">

                      <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold">
                        {doctor.initials || 'D'}
                      </div>

                      <div className="min-w-0">

                        <p className="text-sm font-bold text-slate-800 truncate">
                          {doctor.name}
                        </p>

                        <p className="text-[10px] text-slate-500 truncate">
                          {doctor.email}
                        </p>

                      </div>

                    </div>

                  </div>

                  <Link
                    href="/doctors/profile"
                    onClick={() =>
                      setShowProfileMenu(false)
                    }
                    className="block px-4 py-3 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    👤 My Profile
                  </Link>

                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-3 text-xs font-semibold text-red-600 hover:bg-red-50 border-t border-slate-100"
                  >
                    🚪 Logout
                  </button>

                </div>
              )}

            </div>

          </div>

        </div>

      </header>

      {/* =====================================================
          MAIN
      ===================================================== */}

      <main className="max-w-7xl mx-auto px-4 py-8 space-y-7">

        {/* PAGE TITLE */}

        <section className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">

          <div>

            <h1 className="text-2xl font-bold text-slate-800">
              All Appointments
            </h1>

            <p className="text-xs text-slate-500 mt-1">
              Manage all your patient bookings from one place.
            </p>

          </div>

          <Link
            href="/doctors/calendar"
            className="inline-flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-sm"
          >
            📅 Open Calendar
          </Link>

        </section>

        {/* =====================================================
            SUMMARY CARDS
        ===================================================== */}

        <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">

          <button
            onClick={() => setStatusFilter('ALL')}
            className={`text-left bg-white rounded-2xl p-4 border shadow-sm transition ${
              statusFilter === 'ALL'
                ? 'border-blue-400 ring-2 ring-blue-100'
                : 'border-slate-200'
            }`}
          >
            <p className="text-[10px] font-semibold text-slate-500">
              Total
            </p>

            <p className="text-2xl font-bold text-slate-800 mt-1">
              {totalCount}
            </p>
          </button>

          <button
            onClick={() => setStatusFilter('PENDING')}
            className="text-left bg-white rounded-2xl p-4 border border-amber-200 shadow-sm"
          >
            <p className="text-[10px] font-semibold text-amber-600">
              Pending
            </p>

            <p className="text-2xl font-bold text-amber-700 mt-1">
              {pendingCount}
            </p>
          </button>

          <button
            onClick={() => setStatusFilter('CONFIRMED')}
            className="text-left bg-white rounded-2xl p-4 border border-blue-200 shadow-sm"
          >
            <p className="text-[10px] font-semibold text-blue-600">
              Confirmed
            </p>

            <p className="text-2xl font-bold text-blue-700 mt-1">
              {confirmedCount}
            </p>
          </button>

          <button
            onClick={() => setStatusFilter('COMPLETED')}
            className="text-left bg-white rounded-2xl p-4 border border-emerald-200 shadow-sm"
          >
            <p className="text-[10px] font-semibold text-emerald-600">
              Completed
            </p>

            <p className="text-2xl font-bold text-emerald-700 mt-1">
              {completedCount}
            </p>
          </button>

          <button
            onClick={() => setStatusFilter('CANCELLED')}
            className="text-left bg-white rounded-2xl p-4 border border-red-200 shadow-sm"
          >
            <p className="text-[10px] font-semibold text-red-600">
              Cancelled
            </p>

            <p className="text-2xl font-bold text-red-600 mt-1">
              {cancelledCount}
            </p>
          </button>

          <button
            onClick={() => setStatusFilter('MISSED')}
            className="text-left bg-white rounded-2xl p-4 border border-slate-200 shadow-sm"
          >
            <p className="text-[10px] font-semibold text-slate-500">
              Missed
            </p>

            <p className="text-2xl font-bold text-slate-700 mt-1">
              {missedCount}
            </p>
          </button>

        </section>

        {/* =====================================================
            SEARCH + FILTER
        ===================================================== */}

        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4">

          <div className="flex flex-col md:flex-row gap-3">

            <div className="flex-1 relative">

              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                🔍
              </span>

              <input
                type="text"
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                placeholder="Search patient name, email, phone, type..."
                className="w-full border border-slate-200 rounded-xl pl-9 pr-4 py-3 text-xs outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              />

            </div>

            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(
                  e.target.value as FilterStatus
                )
              }
              className="border border-slate-200 rounded-xl px-4 py-3 text-xs font-semibold text-slate-700 outline-none focus:border-blue-400"
            >
              <option value="ALL">All Status</option>
              <option value="PENDING">Pending</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="UPCOMING">Upcoming</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
              <option value="MISSED">Missed</option>
            </select>

          </div>

        </section>

        {/* =====================================================
            APPOINTMENTS
        ===================================================== */}

        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">

          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">

            <div>

              <h2 className="text-base font-bold text-slate-800">
                Appointment Bookings
              </h2>

              <p className="text-[11px] text-slate-500 mt-1">
                Showing {filteredAppointments.length} of{' '}
                {appointments.length} appointments
              </p>

            </div>

          </div>

          {filteredAppointments.length === 0 ? (

            <div className="py-16 text-center">

              <div className="text-4xl mb-3">
                📅
              </div>

              <h3 className="font-bold text-slate-700">
                No appointments found
              </h3>

              <p className="text-xs text-slate-400 mt-1">
                Try changing your search or status filter.
              </p>

            </div>

          ) : (

            <div className="divide-y divide-slate-100">

              {filteredAppointments.map((apt) => (

                <div
                  key={apt.id}
                  className="p-5 hover:bg-slate-50 transition"
                >

                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">

                    {/* PATIENT */}

                    <div className="flex items-start gap-4 min-w-0">

                      <div className="w-11 h-11 shrink-0 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm">
                        {(apt.patientName || 'P')
                          .charAt(0)
                          .toUpperCase()}
                      </div>

                      <div className="min-w-0">

                        <div className="flex flex-wrap items-center gap-2">

                          <h3 className="font-bold text-slate-800 text-sm">
                            {apt.patientName}
                          </h3>

                          <span
                            className={`text-[9px] font-bold px-2 py-1 rounded-full border ${getStatusStyle(
                              apt.status
                            )}`}
                          >
                            {apt.status}
                          </span>

                        </div>

                        <p className="text-[11px] text-slate-500 mt-1">
                          {apt.patientEmail}
                        </p>

                        <p className="text-[11px] text-slate-500 mt-1">
                          {apt.patientPhone}
                        </p>

                      </div>

                    </div>

                    {/* DATE / TIME */}

                    <div className="min-w-[190px]">

                      <p className="text-[10px] font-semibold text-slate-400 uppercase">
                        Date & Time
                      </p>

                      <p className="text-sm font-bold text-slate-800 mt-1">
                        📅 {apt.date}
                      </p>

                      <p className="text-xs text-blue-600 font-semibold mt-1">
                        🕐 {apt.timeSlot} - {apt.endTime}
                      </p>

                    </div>

                    {/* TYPE */}

                    <div className="min-w-[120px]">

                      <p className="text-[10px] font-semibold text-slate-400 uppercase">
                        Appointment
                      </p>

                      <p className="text-xs font-bold text-slate-700 mt-1">
                        {apt.type}
                      </p>

                      {apt.room && (
                        <p className="text-[10px] text-slate-500 mt-1">
                          Room: {apt.room}
                        </p>
                      )}

                    </div>

                    {/* ACTIONS */}

                    <div className="flex flex-wrap gap-2">

                      <button
                        onClick={() =>
                          setSelectedApt(apt)
                        }
                        className="px-3 py-2 rounded-lg border border-blue-200 bg-blue-50 text-blue-700 text-[10px] font-bold hover:bg-blue-100"
                      >
                        Patient Details
                      </button>

                      {apt.status === 'PENDING' && (
                        <button
                          onClick={() =>
                            handleStatusUpdate(
                              apt.id,
                              'CONFIRMED'
                            )
                          }
                          className="px-3 py-2 rounded-lg bg-blue-600 text-white text-[10px] font-bold hover:bg-blue-700"
                        >
                          Confirm
                        </button>
                      )}

                      {(apt.status === 'CONFIRMED' ||
                        apt.status === 'UPCOMING') && (
                        <>
                          <button
                            onClick={() =>
                              handleStatusUpdate(
                                apt.id,
                                'COMPLETED'
                              )
                            }
                            className="px-3 py-2 rounded-lg bg-emerald-600 text-white text-[10px] font-bold hover:bg-emerald-700"
                          >
                            Complete
                          </button>

                          <button
                            onClick={() =>
                              handleStatusUpdate(
                                apt.id,
                                'MISSED'
                              )
                            }
                            className="px-3 py-2 rounded-lg border border-slate-300 text-slate-600 text-[10px] font-bold hover:bg-slate-100"
                          >
                            Missed
                          </button>
                        </>
                      )}

                      {(apt.status === 'PENDING' ||
                        apt.status === 'CONFIRMED' ||
                        apt.status === 'UPCOMING') && (
                        <button
                          onClick={() =>
                            handleStatusUpdate(
                              apt.id,
                              'CANCELLED'
                            )
                          }
                          className="px-3 py-2 rounded-lg border border-red-200 text-red-600 text-[10px] font-bold hover:bg-red-50"
                        >
                          Cancel
                        </button>
                      )}

                    </div>

                  </div>

                </div>

              ))}

            </div>

          )}

        </section>

      </main>

      {/* =====================================================
          PATIENT DETAILS MODAL
      ===================================================== */}

      {selectedApt && (

        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">

          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-slate-100">

            <div className="flex justify-between items-center border-b border-slate-100 pb-4">

              <div>

                <h3 className="font-bold text-slate-800">
                  Patient Details
                </h3>

                <p className="text-[10px] text-slate-400 mt-1">
                  Appointment information
                </p>

              </div>

              <button
                onClick={() =>
                  setSelectedApt(null)
                }
                className="text-slate-500 hover:text-red-600 bg-slate-50 hover:bg-red-50 w-8 h-8 rounded-lg text-xs"
              >
                ✕
              </button>

            </div>

            <div className="py-5 space-y-3 text-xs text-slate-600">

              <div className="flex justify-between gap-4">
                <span className="font-semibold text-slate-400">
                  Patient
                </span>

                <span className="font-bold text-slate-800 text-right">
                  {selectedApt.patientName}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="font-semibold text-slate-400">
                  Phone
                </span>

                <span className="font-semibold text-slate-700 text-right">
                  {selectedApt.patientPhone}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="font-semibold text-slate-400">
                  Email
                </span>

                <span className="font-semibold text-slate-700 text-right break-all">
                  {selectedApt.patientEmail}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="font-semibold text-slate-400">
                  Date
                </span>

                <span className="font-semibold text-slate-700">
                  {selectedApt.date}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="font-semibold text-slate-400">
                  Time
                </span>

                <span className="font-semibold text-blue-600">
                  {selectedApt.timeSlot} - {selectedApt.endTime}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="font-semibold text-slate-400">
                  Type
                </span>

                <span className="font-semibold text-slate-700">
                  {selectedApt.type}
                </span>
              </div>

              <div className="flex justify-between gap-4">

                <span className="font-semibold text-slate-400">
                  Status
                </span>

                <span
                  className={`px-2 py-1 rounded-full border text-[9px] font-bold ${getStatusStyle(
                    selectedApt.status
                  )}`}
                >
                  {selectedApt.status}
                </span>

              </div>

              {selectedApt.reason && (

                <div className="pt-2 border-t border-slate-100">

                  <p className="font-semibold text-slate-400 mb-1">
                    Reason
                  </p>

                  <p className="text-slate-700">
                    {selectedApt.reason}
                  </p>

                </div>

              )}

              {selectedApt.room && (

                <div className="flex justify-between gap-4">

                  <span className="font-semibold text-slate-400">
                    Room
                  </span>

                  <span className="font-semibold text-slate-700">
                    {selectedApt.room}
                  </span>

                </div>

              )}

            </div>

            <button
              onClick={() =>
                setSelectedApt(null)
              }
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-xl text-xs"
            >
              Close
            </button>

          </div>

        </div>

      )}

    </div>
  );
}