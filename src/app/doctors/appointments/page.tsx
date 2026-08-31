'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';

interface Doctor {
  id: string;
  name: string;
  specialty: string;
  bio: string;
  experience: string;
  rating: number;
  clinic: string;
  photo: string;
}

// Fixed 4 Time Slots Requirement
const TIME_SLOTS = [
  '10:00 AM - 12:00 PM',
  '12:30 PM - 01:00 PM',
  '03:00 PM - 05:00 PM',
  '06:00 PM - 07:30 PM',
];

// Sample Doctors Database
const DOCTORS_DATA: Record<string, Doctor> = {
  '1': { id: '1', name: 'Dr. Sarah Haddad', specialty: 'Cardiology', bio: 'Specializes in preventive cardiology and heart rhythm disorders.', experience: '14 yrs', rating: 4.9, clinic: 'Meridian Clinic — Downtown', photo: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=300&auto=format&fit=crop&q=80' },
  '2': { id: '2', name: 'Dr. Elena Petrova', specialty: 'Neurology', bio: 'Specializes in headache disorders and neurodegenerative conditions.', experience: '16 yrs', rating: 4.9, clinic: 'Meridian Clinic — Riverside', photo: 'https://images.unsplash.com/photo-1594824813566-88855ce78905?w=300&auto=format&fit=crop&q=80' },
  '3': { id: '3', name: 'Dr. Amina Farouk', specialty: 'Pediatrics', bio: 'Provides comprehensive care for infants through adolescents.', experience: '11 yrs', rating: 4.8, clinic: 'Meridian Clinic — Riverside', photo: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=300&auto=format&fit=crop&q=80' },
};

export default function BookAppointmentPage() {
  const params = useParams();
  const router = useRouter();
  const doctorId = (params?.id as string) || '1';

  // Selected doctor fallback
  const doctor = DOCTORS_DATA[doctorId] || DOCTORS_DATA['1'];

  const [selectedDate, setSelectedDate] = useState<number | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string>('');
  const [isBooked, setIsBooked] = useState(false);

  // Generate 30 Days Month Calendar (Day 1 to 30)
  const daysArray = Array.from({ length: 30 }, (_, i) => {
    const dayNumber = i + 1;
    // Assuming Day 7, 14, 21, 28 are Sundays for logic
    const isSunday = dayNumber % 7 === 0; 
    return { dayNumber, isSunday };
  });

  const handleBooking = () => {
    if (!selectedDate || !selectedSlot) {
      alert('Kripya Date aur Time Slot dono select karein!');
      return;
    }
    setIsBooked(true);
  };

  return (
    <div className="min-h-screen bg-[#F7F9FC] font-sans">
      {/* Top Navbar */}
      <header className="bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center shadow-sm">
        <Link href="/" className="text-xl font-bold text-slate-800">
          Amble <span className="text-xs text-blue-600 font-medium">| Healthcare</span>
        </Link>
        <div className="flex items-center gap-6 text-sm font-medium text-slate-600">
          <Link href="/" className="text-blue-600 font-semibold border-b-2 border-blue-600 pb-1">Home</Link>
          <span className="cursor-pointer hover:text-slate-900">Appointments</span>
          <span className="cursor-pointer hover:text-slate-900">Records</span>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        
        {/* Back Button */}
        <Link href="/" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-800">
          ← Back to profile
        </Link>

        {/* Selected Doctor Summary Card */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex items-start gap-5">
          <img
            src={doctor.photo}
            alt={doctor.name}
            className="w-20 h-20 rounded-xl object-cover border border-slate-100"
          />
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-slate-800">{doctor.name}</h2>
            <p className="text-xs font-semibold text-blue-600">{doctor.specialty}</p>
            <p className="text-xs text-slate-500">★ {doctor.rating} • {doctor.experience} • {doctor.clinic}</p>
            <p className="text-xs text-slate-600 line-clamp-1">{doctor.bio}</p>
          </div>
        </div>

        {/* Booking Successful Notification */}
        {isBooked ? (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 text-center space-y-3">
            <div className="text-3xl">🎉</div>
            <h3 className="text-xl font-bold text-emerald-800">Appointment Booked Successfully!</h3>
            <p className="text-sm text-emerald-700">
              Your appointment with <span className="font-semibold">{doctor.name}</span> is confirmed for{' '}
              <span className="font-bold">Date {selectedDate}</span> at <span className="font-bold">{selectedSlot}</span>.
            </p>
            <button
              onClick={() => router.push('/')}
              className="mt-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-5 py-2.5 rounded-xl transition-all"
            >
              Go to Home Page
            </button>
          </div>
        ) : (
          <>
            {/* Date Selection Box (30 Days) */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-800">Select a Date (30 Days)</h3>
              
              <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
                {daysArray.map(({ dayNumber, isSunday }) => (
                  <button
                    key={dayNumber}
                    disabled={isSunday}
                    onClick={() => setSelectedDate(dayNumber)}
                    className={`p-2 rounded-xl text-xs font-semibold border flex flex-col items-center justify-center transition-all ${
                      isSunday
                        ? 'bg-slate-100 text-slate-300 border-slate-100 cursor-not-allowed'
                        : selectedDate === dayNumber
                        ? 'bg-slate-900 text-white border-slate-900 shadow-md'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-blue-400'
                    }`}
                  >
                    <span>Day</span>
                    <span className="text-sm font-bold">{dayNumber}</span>
                    {isSunday && <span className="text-[9px] text-red-400 font-normal">Off</span>}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-slate-400">* Note: Sundays are disabled (Off Day).</p>
            </div>

            {/* Available Time Slots Box */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-800">Available Times</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {TIME_SLOTS.map((slot) => (
                  <button
                    key={slot}
                    onClick={() => setSelectedSlot(slot)}
                    className={`p-3 rounded-xl text-xs font-semibold border text-center transition-all ${
                      selectedSlot === slot
                        ? 'bg-blue-600 text-white border-blue-600 shadow-md'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-blue-400'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            {/* Book Button */}
            <button
              onClick={handleBooking}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-2xl transition-all shadow-md text-sm"
            >
              Confirm Appointment Booking
            </button>
          </>
        )}

      </main>
    </div>
  );
}