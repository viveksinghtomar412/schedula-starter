'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAppointments } from '../../../context/AppointmentContext';

export default function PatientAppointmentsPage() {
  const { appointments, notifications, markNotificationRead } = useAppointments();
  const [activeTab, setActiveTab] = useState<'Upcoming' | 'Completed' | 'Cancelled' | 'Missed'>('Upcoming');
  const [showNotif, setShowNotif] = useState(false);
  const [reviewDoctor, setReviewDoctor] = useState<string | null>(null);

  const filtered = appointments.filter((apt) => {
    if (activeTab === 'Upcoming') return apt.status === 'CONFIRMED' || apt.status === 'UPCOMING' || apt.status === 'PENDING';
    if (activeTab === 'Completed') return apt.status === 'COMPLETED';
    if (activeTab === 'Cancelled') return apt.status === 'CANCELLED';
    return apt.status === 'MISSED';
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen bg-[#F7F9FC] font-sans">
      <header className="bg-[#0B192C] text-white px-8 py-4 flex justify-between items-center relative shadow-md">
        <Link href="/" className="text-xl font-bold text-blue-400">Schedula Patient Portal</Link>
        
        <div className="relative flex items-center gap-4">
          <button onClick={() => setShowNotif(!showNotif)} className="relative p-2 text-slate-300 hover:text-white">
            🔔
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 bg-red-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotif && (
            <div className="absolute right-0 top-12 w-80 bg-white text-slate-800 rounded-2xl shadow-xl border border-slate-200 p-4 z-50 space-y-3">
              <div className="flex justify-between items-center border-b pb-2">
                <h4 className="font-bold text-xs">Notifications</h4>
                <span className="text-[10px] text-slate-400">{notifications.length} total</span>
              </div>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {notifications.map((n) => (
                  <div key={n.id} onClick={() => markNotificationRead(n.id)} className={`p-2.5 rounded-xl text-xs ${n.read ? 'bg-slate-50' : 'bg-blue-50 border-l-2 border-blue-600'} cursor-pointer`}>
                    <p className="font-bold text-slate-800">{n.title}</p>
                    <p className="text-[11px] text-slate-500">{n.message}</p>
                    <span className="text-[9px] text-slate-400 mt-1 block">{n.timestamp}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        <h1 className="text-2xl font-bold text-slate-800">My Appointments</h1>

        <div className="flex gap-2 border-b border-slate-200 pb-2">
          {(['Upcoming', 'Completed', 'Cancelled', 'Missed'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === tab ? 'bg-blue-600 text-white shadow-sm' : 'bg-white text-slate-600 border'}`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          {filtered.length > 0 ? (
            filtered.map((apt) => (
              <div key={apt.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex justify-between items-center">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold bg-blue-50 text-blue-700 px-2 py-0.5 rounded-md">{apt.status}</span>
                  <h3 className="font-bold text-slate-800 text-base">{apt.doctorName}</h3>
                  <p className="text-xs text-blue-600 font-medium">{apt.doctorSpecialty}</p>
                  <p className="text-xs text-slate-500">{apt.date} at {apt.timeSlot} ({apt.type})</p>

                  {apt.status === 'COMPLETED' && (
                    <div className="pt-2">
                      {apt.hasPrescription ? (
                        <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          ✓ Prescription Available
                        </span>
                      ) : (
                        <span className="text-[11px] font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                          Prescription Not Available
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {apt.status === 'COMPLETED' && (
                  <div className="flex flex-col gap-2">
                    {apt.hasPrescription && (
                      <button onClick={() => alert('Downloading Prescription PDF...')} className="bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold px-3 py-1.5 rounded-lg text-xs">
                        Download PDF
                      </button>
                    )}
                    <button onClick={() => setReviewDoctor(apt.doctorName)} className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-3 py-1.5 rounded-lg text-xs">
                      Review Doctor
                    </button>
                    <Link href="/" className="bg-emerald-600 hover:bg-emerald-700 text-white text-center font-semibold px-3 py-1.5 rounded-lg text-xs">
                      Rebook
                    </Link>
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="text-center py-10 bg-white rounded-2xl border text-slate-400 text-xs">
              No {activeTab.toLowerCase()} appointments found.
            </div>
          )}
        </div>
      </main>

      {reviewDoctor && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-xs w-full space-y-4 shadow-2xl">
            <h3 className="font-bold text-slate-800 text-sm">Review {reviewDoctor}</h3>
            <select className="w-full p-2 border rounded-xl text-xs bg-slate-50">
              <option value={5}>⭐⭐⭐⭐⭐ (5/5)</option>
              <option value={4}>⭐⭐⭐⭐ (4/5)</option>
              <option value={3}>⭐⭐⭐ (3/5)</option>
            </select>
            <textarea placeholder="Write feedback..." className="w-full p-2 border rounded-xl text-xs bg-slate-50" rows={3}></textarea>
            <button onClick={() => { alert('Review submitted!'); setReviewDoctor(null); }} className="w-full bg-blue-600 text-white font-semibold py-2 rounded-xl text-xs">
              Submit Review
            </button>
          </div>
        </div>
      )}
    </div>
  );
}