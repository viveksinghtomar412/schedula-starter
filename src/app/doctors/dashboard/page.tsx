'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';

export default function DoctorDashboard() {
  const [doctorName, setDoctorName] = useState('Dr. Smith');
  const [appointments, setAppointments] = useState([
    { id: '1', patientName: 'John Doe', date: '2026-09-01', time: '10:00 AM', status: 'Confirmed' },
    { id: '2', patientName: 'Sarah Jenkins', date: '2026-09-01', time: '11:30 AM', status: 'Pending' },
  ]);

  useEffect(() => {
    const savedProfile = localStorage.getItem('doctor_profile');
    if (savedProfile) {
      const data = JSON.parse(savedProfile);
      if (data.fullName) setDoctorName(data.fullName);
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#F0F4F9]">
      {/* Header */}
      <header className="bg-[#0F172A] text-white px-6 py-4 flex justify-between items-center shadow-md">
        <h1 className="text-xl font-bold tracking-wide">Schedula <span className="text-blue-400 text-sm font-normal">| Doctor Portal</span></h1>
        <div className="flex items-center gap-4">
          <span className="text-sm text-slate-300">Welcome, <strong className="text-white">{doctorName}</strong></span>
          <Link href="/login" className="bg-red-500 hover:bg-red-600 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all">
            Logout
          </Link>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-6xl mx-auto p-6">
        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex justify-between items-center">
            <div>
              <h3 className="font-semibold text-slate-800 text-lg">Manage Profile & Availability</h3>
              <p className="text-xs text-slate-500">Update availability slots and personal details.</p>
            </div>
            <Link href="/doctors/profile" className="bg-[#3B82F6] hover:bg-blue-600 text-white px-4 py-2 rounded-xl text-xs font-medium transition-all shadow-sm">
              My Profile & Slots
            </Link>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex justify-between items-center">
            <div>
              <h3 className="font-semibold text-slate-800 text-lg">All Appointments</h3>
              <p className="text-xs text-slate-500">View detailed list of patient bookings.</p>
            </div>
            <Link href="/doctors/appointments" className="bg-slate-800 hover:bg-slate-900 text-white px-4 py-2 rounded-xl text-xs font-medium transition-all shadow-sm">
              View All
            </Link>
          </div>
        </div>

        {/* Upcoming Appointments */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-800 mb-4">Upcoming Appointments</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-slate-700 text-xs uppercase font-semibold">
                <tr>
                  <th className="p-3 rounded-l-lg">Patient Name</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Time</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {appointments.map((apt) => (
                  <tr key={apt.id}>
                    <td className="p-3 font-medium text-slate-800">{apt.patientName}</td>
                    <td className="p-3">{apt.date}</td>
                    <td className="p-3">{apt.time}</td>
                    <td className="p-3">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                        apt.status === 'Confirmed' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                      }`}>
                        {apt.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}