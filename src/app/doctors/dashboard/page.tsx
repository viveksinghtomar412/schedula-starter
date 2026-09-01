'use client';

import React, { useEffect, useState } from 'react';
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

export default function DoctorDashboard() {
  const router = useRouter();

  const { appointments, updateStatus } =
    useAppointments();

  const [selectedApt, setSelectedApt] =
    useState<Appointment | null>(null);

  const [doctor, setDoctor] =
    useState<DoctorToken | null>(null);

  const [showProfileMenu, setShowProfileMenu] =
    useState(false);

  // =====================================================
  // CHECK DOCTOR LOGIN
  // =====================================================

  useEffect(() => {
    const storedDoctor =
      localStorage.getItem('doctor_token');

    if (!storedDoctor) {
      router.replace('/doctors/login');
      return;
    }

    try {
      const parsedDoctor: DoctorToken =
        JSON.parse(storedDoctor);

      setDoctor(parsedDoctor);
    } catch (error) {
      console.error(
        'Invalid doctor token:',
        error
      );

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
  // UPCOMING APPOINTMENTS
  // =====================================================

  const upcomingAppointments =
    appointments.filter(
      (apt) =>
        apt.status === 'CONFIRMED' ||
        apt.status === 'UPCOMING'
    );

  // =====================================================
  // PENDING APPOINTMENTS
  // =====================================================

  const pendingAppointments =
    appointments.filter(
      (apt) => apt.status === 'PENDING'
    );

  // =====================================================
  // UPDATE STATUS
  // =====================================================

  const handleStatusUpdate = (
    id: string,
    status: Appointment['status']
  ) => {
    updateStatus(id, status);
  };

  // =====================================================
  // LOADING
  // =====================================================

  if (!doctor) {
    return (
      <div className="min-h-screen bg-[#F7F9FC] flex items-center justify-center">
        <div className="text-sm text-slate-500">
          Loading dashboard...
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
                className="text-blue-600 border-b-2 border-blue-600 pb-1"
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
                className="text-slate-600 hover:text-blue-600"
              >
                All Appointments
              </Link>

            </div>

            {/* DOCTOR ACCOUNT */}

            <div className="relative">

              <button
                onClick={() =>
                  setShowProfileMenu(
                    !showProfileMenu
                  )
                }
                className="flex items-center gap-2 hover:bg-slate-100 rounded-full px-2 py-1 transition"
              >

                {/* INITIALS */}

                <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold border-2 border-blue-200">
                  {doctor.initials || 'D'}
                </div>

                {/* NAME + EMAIL */}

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

              {/* DROPDOWN */}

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

      <main className="max-w-5xl mx-auto px-4 py-8 space-y-8">

        {/* WELCOME */}

        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">

          <div className="flex items-center gap-4">

            <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold">
              {doctor.initials || 'D'}
            </div>

            <div>

              <h1 className="text-xl font-bold text-slate-800">
                Welcome, {doctor.name}
              </h1>

              <p className="text-xs text-slate-500 mt-1">
                {doctor.email}
              </p>

              {doctor.specialty && (
                <p className="text-xs text-blue-600 font-semibold mt-1">
                  {doctor.specialty}
                </p>
              )}

            </div>

          </div>

        </section>

        {/* =====================================================
            PENDING
        ===================================================== */}

        {pendingAppointments.length > 0 && (

          <section>

            <div className="mb-4">

              <h2 className="text-xl font-bold text-slate-800">
                Pending Appointments
              </h2>

              <p className="text-xs text-slate-500 mt-1">
                Appointments waiting for your confirmation.
              </p>

            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              {pendingAppointments.map((apt) => (

                <div
                  key={apt.id}
                  className="bg-white p-5 rounded-2xl border border-amber-200 shadow-sm space-y-4"
                >

                  <div className="flex justify-between items-start">

                    <div>

                      <span className="text-[10px] font-bold bg-amber-50 text-amber-700 px-2 py-0.5 rounded-md border border-amber-100">
                        PENDING
                      </span>

                      <h3 className="font-bold text-slate-800 text-base mt-2">
                        {apt.patientName}
                      </h3>

                      <p className="text-xs text-slate-500 mt-1">
                        {apt.date} • {apt.timeSlot} - {apt.endTime}
                      </p>

                      <p className="text-xs text-slate-500 mt-1">
                        {apt.type}
                      </p>

                    </div>

                    <span className="text-xs font-bold bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full">
                      Pending
                    </span>

                  </div>

                  <div className="pt-3 border-t border-slate-100 flex justify-between items-center">

                    <button
                      onClick={() =>
                        setSelectedApt(apt)
                      }
                      className="text-xs font-semibold text-blue-600 hover:text-blue-800 bg-white border border-blue-600 hover:bg-blue-50 px-3 py-2 rounded-lg flex items-center gap-1"
                    >
                      👤 Patient Details
                    </button>

                    <div className="flex gap-2">

                      <button
                        onClick={() =>
                          handleStatusUpdate(
                            apt.id,
                            'CONFIRMED'
                          )
                        }
                        className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-3 py-2 rounded-lg font-semibold"
                      >
                        Confirm
                      </button>

                      <button
                        onClick={() =>
                          handleStatusUpdate(
                            apt.id,
                            'CANCELLED'
                          )
                        }
                        className="bg-white hover:bg-blue-50 text-blue-600 border border-blue-600 text-xs px-3 py-2 rounded-lg font-semibold"
                      >
                        Cancel
                      </button>

                    </div>

                  </div>

                </div>

              ))}

            </div>

          </section>

        )}

        {/* =====================================================
            UPCOMING
        ===================================================== */}

        <section>

          <div className="mb-4">

            <h1 className="text-2xl font-bold text-slate-800">
              Upcoming Appointments
            </h1>

            <p className="text-xs text-slate-500 mt-1">
              Overview of confirmed upcoming patient visits.
            </p>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            {upcomingAppointments.length > 0 ? (

              upcomingAppointments.map((apt) => (

                <div
                  key={apt.id}
                  className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-4"
                >

                  <div className="flex justify-between items-start">

                    <div>

                      <span className="text-[10px] font-bold bg-blue-50 text-blue-700 px-2 py-0.5 rounded-md border border-blue-100">
                        {apt.type}
                      </span>

                      <h3 className="font-bold text-slate-800 text-base mt-2">
                        {apt.patientName}
                      </h3>

                      <p className="text-xs text-slate-500 mt-1">
                        {apt.date} • {apt.timeSlot} - {apt.endTime}
                      </p>

                    </div>

                    <span className="text-xs font-bold bg-blue-100 text-blue-800 px-2.5 py-1 rounded-full">
                      {apt.status}
                    </span>

                  </div>

                  <div className="pt-3 border-t border-slate-100 flex justify-between items-center">

                    <button
                      onClick={() =>
                        setSelectedApt(apt)
                      }
                      className="text-xs font-semibold text-blue-600 hover:text-blue-800 bg-white border border-blue-600 hover:bg-blue-50 px-3 py-2 rounded-lg flex items-center gap-1"
                    >
                      👤 Patient Details
                    </button>

                    <div className="flex gap-2">

                      <button
                        onClick={() =>
                          handleStatusUpdate(
                            apt.id,
                            'COMPLETED'
                          )
                        }
                        className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-3 py-2 rounded-lg font-semibold"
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
                        className="bg-white hover:bg-blue-50 text-blue-600 border border-blue-600 text-xs px-3 py-2 rounded-lg font-semibold"
                      >
                        Missed
                      </button>

                      <button
                        onClick={() =>
                          handleStatusUpdate(
                            apt.id,
                            'CANCELLED'
                          )
                        }
                        className="bg-white hover:bg-blue-50 text-blue-600 border border-blue-600 text-xs px-3 py-2 rounded-lg font-semibold"
                      >
                        Cancel
                      </button>

                    </div>

                  </div>

                </div>

              ))

            ) : (

              <div className="col-span-2 text-center py-12 bg-white rounded-2xl border border-slate-200 text-slate-400 text-xs">
                No upcoming appointments scheduled.
              </div>

            )}

          </div>

        </section>

      </main>

      {/* =====================================================
          PATIENT DETAILS MODAL
      ===================================================== */}

      {selectedApt && (

        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">

          <div className="bg-white rounded-2xl p-6 max-w-sm w-full space-y-4 shadow-2xl border border-slate-100">

            <div className="flex justify-between items-center border-b pb-2">

              <h3 className="font-bold text-slate-800">
                Patient Details
              </h3>

              <button
                onClick={() =>
                  setSelectedApt(null)
                }
                className="text-blue-600 hover:text-blue-800 bg-white border border-blue-600 hover:bg-blue-50 px-2 py-1 rounded-lg text-xs"
              >
                ✕
              </button>

            </div>

            <div className="text-xs space-y-2 text-slate-600">

              <p>
                <span className="font-bold">
                  Name:
                </span>{' '}
                {selectedApt.patientName}
              </p>

              <p>
                <span className="font-bold">
                  Phone:
                </span>{' '}
                {selectedApt.patientPhone}
              </p>

              <p>
                <span className="font-bold">
                  Email:
                </span>{' '}
                {selectedApt.patientEmail}
              </p>

              <p>
                <span className="font-bold">
                  Date:
                </span>{' '}
                {selectedApt.date}
              </p>

              <p>
                <span className="font-bold">
                  Time:
                </span>{' '}
                {selectedApt.timeSlot} - {selectedApt.endTime}
              </p>

              <p>
                <span className="font-bold">
                  Type:
                </span>{' '}
                {selectedApt.type}
              </p>

              <p>
                <span className="font-bold">
                  Status:
                </span>{' '}
                {selectedApt.status}
              </p>

              {selectedApt.reason && (
                <p>
                  <span className="font-bold">
                    Reason:
                  </span>{' '}
                  {selectedApt.reason}
                </p>
              )}

              {selectedApt.room && (
                <p>
                  <span className="font-bold">
                    Room:
                  </span>{' '}
                  {selectedApt.room}
                </p>
              )}

            </div>

            <button
              onClick={() =>
                setSelectedApt(null)
              }
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg text-xs"
            >
              Close
            </button>

          </div>

        </div>

      )}

    </div>
  );
}