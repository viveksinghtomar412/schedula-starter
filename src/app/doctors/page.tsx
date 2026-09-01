'use client';

import { useState } from 'react';

interface Doctor {
  id: string;
  name: string;
  specialty: string;
  avatar: string;
  nextSlot: string;
  experience: string;
  rating: string;
}

const DOCTORS_LIST: Doctor[] = [
  {
    id: '1',
    name: 'Dr. Anika Rao',
    specialty: 'General Medicine',
    avatar: 'AR',
    nextSlot: 'Aug 28, 2026, 09:00 AM',
    experience: '8 Yrs Exp',
    rating: '4.9 ★',
  },
  {
    id: '2',
    name: 'Dr. Martin Cole',
    specialty: 'Dermatology',
    avatar: 'MC',
    nextSlot: 'Aug 28, 2026, 11:15 AM',
    experience: '12 Yrs Exp',
    rating: '4.8 ★',
  },
  {
    id: '3',
    name: 'Dr. Sarah Jenkins',
    specialty: 'Pediatrics',
    avatar: 'SJ',
    nextSlot: 'Aug 28, 2026, 01:30 PM',
    experience: '6 Yrs Exp',
    rating: '4.9 ★',
  },
  {
    id: '4',
    name: 'Dr. Vikram Malhotra',
    specialty: 'Cardiology',
    avatar: 'VM',
    nextSlot: 'Aug 28, 2026, 04:00 PM',
    experience: '15 Yrs Exp',
    rating: '5.0 ★',
  },
];

const TIME_SLOTS = ['09:00 AM', '10:00 AM', '11:15 AM', '02:00 PM', '04:00 PM'];

export default function BookingFlowPage() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('2026-08-28');
  const [selectedSlot, setSelectedSlot] = useState<string>('04:00 PM');

  // Step 1 -> Step 2
  const handleSelectDoctor = (doc: Doctor) => {
    setSelectedDoctor(doc);
    setStep(2);
  };

  // Step 2 -> Step 3
  const handleConfirmAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedDoctor && selectedDate && selectedSlot) {
      setStep(3);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 font-sans text-slate-100 flex flex-col items-center justify-center p-4 md:p-10 relative overflow-hidden">
      
      {/* Background Decorative Glow Orbs */}
      <div className="absolute top-1/4 -left-20 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* SCREEN 1: DOCTORS LISTING */}
      {step === 1 && (
        <div className="max-w-5xl w-full space-y-8 relative z-10">
          
          {/* Header Block */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-800/80 backdrop-blur-md p-6 rounded-3xl border border-slate-700/60 shadow-xl">
            <div>
              <span className="text-[11px] font-bold tracking-wider text-emerald-400 uppercase bg-emerald-950/60 border border-emerald-800/50 px-3 py-1 rounded-full">
                Schedula Care Network
              </span>
              <h1 className="text-2xl font-extrabold text-white mt-2">Find Your Specialist</h1>
              <p className="text-xs text-slate-400">Select an experienced practitioner to schedule an instant visit</p>
            </div>
            <div className="flex items-center space-x-2 text-xs font-semibold text-slate-300 bg-slate-900/60 px-4 py-2 rounded-xl border border-slate-700/50">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>4 Specialists Available Today</span>
            </div>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {DOCTORS_LIST.map((doc) => (
              <div
                key={doc.id}
                className="bg-white/95 backdrop-blur-md rounded-3xl p-6 border border-slate-100 shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between space-y-6 text-slate-800 group"
              >
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white font-bold text-sm flex items-center justify-center shadow-md group-hover:bg-emerald-800 transition-colors">
                      {doc.avatar}
                    </div>
                    <span className="text-[11px] font-bold bg-amber-50 text-amber-700 px-2.5 py-1 border border-amber-200/60 rounded-full">
                      {doc.rating}
                    </span>
                  </div>

                  <h3 className="font-extrabold text-slate-900 text-base leading-tight">{doc.name}</h3>
                  <p className="text-xs font-semibold text-emerald-700 mt-0.5">{doc.specialty}</p>
                  <span className="text-[10px] text-slate-400 font-medium block mt-1">{doc.experience}</span>
                </div>

                <div className="space-y-4 pt-3 border-t border-slate-100">
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Next Slot</span>
                    <span className="text-xs font-bold text-slate-700">{doc.nextSlot}</span>
                  </div>

                  <button
                    onClick={() => handleSelectDoctor(doc)}
                    className="w-full py-3 bg-black hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-all shadow-md active:scale-[0.98]"
                  >
                    Book Appointment →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SCREEN 2: BOOK APPOINTMENT FORM */}
      {step === 2 && selectedDoctor && (
        <div className="max-w-md w-full bg-white/95 backdrop-blur-md rounded-3xl p-8 border border-slate-100 shadow-2xl space-y-6 relative z-10 text-slate-800">
          
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h1 className="text-xl font-extrabold text-slate-900">Book Appointment</h1>
              <p className="text-xs text-slate-400 mt-0.5">Select a preferred slot date and time</p>
            </div>
            <button
              onClick={() => setStep(1)}
              className="text-xs font-bold text-slate-400 hover:text-black transition-colors px-2 py-1 bg-slate-100 rounded-lg"
            >
              ← Back
            </button>
          </div>

          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-black text-white text-xs font-bold flex items-center justify-center shrink-0">
              {selectedDoctor.avatar}
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Selected Doctor</span>
              <h3 className="font-bold text-slate-900 text-sm leading-snug">{selectedDoctor.name}</h3>
              <p className="text-xs text-emerald-700 font-semibold">{selectedDoctor.specialty}</p>
            </div>
          </div>

          <form onSubmit={handleConfirmAppointment} className="space-y-5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Select Date
              </label>
              <input
                type="date"
                required
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-black focus:bg-white transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                Available Time Slots
              </label>
              <div className="grid grid-cols-3 gap-2">
                {TIME_SLOTS.map((slot) => {
                  const isSelected = selectedSlot === slot;
                  return (
                    <button
                      type="button"
                      key={slot}
                      onClick={() => setSelectedSlot(slot)}
                      className={`py-2.5 text-xs font-bold rounded-xl border transition-all ${
                        isSelected
                          ? 'bg-black text-white border-black shadow-md scale-[1.02]'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-black hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-all shadow-lg active:scale-[0.98] mt-2"
            >
              Confirm Appointment →
            </button>
          </form>
        </div>
      )}

      {/* SCREEN 3: APPOINTMENT CONFIRMED CARD */}
      {step === 3 && selectedDoctor && (
        <div className="max-w-md w-full bg-white/95 backdrop-blur-md rounded-3xl p-8 border border-slate-100 shadow-2xl text-center space-y-6 relative z-10 text-slate-800">
          
          <div className="flex justify-center">
            <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center shadow-inner">
              <svg className="w-8 h-8 stroke-current" fill="none" viewBox="0 0 24 24" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
          </div>

          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">Appointment Confirmed!</h1>
            <p className="text-xs text-slate-400 mt-1">Your consultation schedule has been registered.</p>
          </div>

          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/80 text-left space-y-3.5 text-xs">
            <div className="flex justify-between items-center border-b border-slate-200/60 pb-2">
              <span className="text-slate-400 font-semibold">Doctor</span>
              <span className="font-bold text-slate-900 text-sm">{selectedDoctor.name}</span>
            </div>

            <div className="flex justify-between items-center border-b border-slate-200/60 pb-2">
              <span className="text-slate-400 font-semibold">Specialty</span>
              <span className="font-bold text-emerald-800">{selectedDoctor.specialty}</span>
            </div>

            <div className="flex justify-between items-center border-b border-slate-200/60 pb-2">
              <span className="text-slate-400 font-semibold">Date</span>
              <span className="font-bold text-slate-900">{selectedDate}</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-slate-400 font-semibold">Time Slot</span>
              <span className="font-bold text-slate-900">{selectedSlot}</span>
            </div>
          </div>

          <button
            onClick={() => setStep(1)}
            className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-all border border-slate-200"
          >
            ← Book Another Appointment
          </button>
        </div>
      )}

    </div>
  );
}