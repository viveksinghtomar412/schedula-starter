'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { isValidSlotDate, getMinBookingDate, getMaxBookingDate } from '@/lib/date-utils';

interface Doctor {
  id: string;
  name: string;
  specialty: string;
  bio: string;
  experience: string;
  rating: number;
  reviewsCount: number;
  clinic: string;
  photo: string;
  availableToday: boolean;
}

interface TimeSlot {
  id: string;
  doctorId: string;
  date: string;
  startTime: string;
  endTime: string;
  isBooked: boolean;
}

export default function HomePage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('All specialties');
  const [sortBy, setSortBy] = useState('Recommended');
  const [onlyAvailableToday, setOnlyAvailableToday] = useState(false);

  // Authentication State
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userEmail, setUserEmail] = useState('');

  useEffect(() => {
    const authStatus = localStorage.getItem('isAuthenticated');
    const storedUser = localStorage.getItem('user');

    if (authStatus === 'true') {
      setIsLoggedIn(true);
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        setUserEmail(parsedUser.email || '');
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('isAuthenticated');
    setIsLoggedIn(false);
    setUserEmail('');
  };

  // Selected Doctor for Booking Slot Modal
  const [selectedDoctorForBooking, setSelectedDoctorForBooking] = useState<Doctor | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  // Helper function to calculate date strings relative to today
  const getOffsetDate = (daysAhead: number) => {
    const d = new Date();
    d.setDate(d.getDate() + daysAhead);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Updated Slots Dataset with multiple slots across doctors & dynamic dates
  const [slots, setSlots] = useState<TimeSlot[]>([
    // Dr. Sarah Haddad (ID: '1')
    { id: 's1', doctorId: '1', date: getOffsetDate(0), startTime: '09:00', endTime: '09:30', isBooked: false },
    { id: 's2', doctorId: '1', date: getOffsetDate(0), startTime: '11:00', endTime: '11:30', isBooked: false },
    { id: 's3', doctorId: '1', date: getOffsetDate(2), startTime: '14:00', endTime: '14:30', isBooked: false },
    { id: 's4', doctorId: '1', date: getOffsetDate(5), startTime: '16:00', endTime: '16:30', isBooked: false },

    // Dr. Maria Garcia (ID: '3')
    { id: 's5', doctorId: '3', date: getOffsetDate(0), startTime: '09:30', endTime: '10:00', isBooked: false },
    { id: 's6', doctorId: '3', date: getOffsetDate(1), startTime: '12:00', endTime: '12:30', isBooked: false },
    { id: 's7', doctorId: '3', date: getOffsetDate(3), startTime: '15:00', endTime: '15:30', isBooked: false },
    { id: 's8', doctorId: '3', date: getOffsetDate(7), startTime: '17:00', endTime: '17:30', isBooked: false },

    // Dr. James Wilson (ID: '4')
    { id: 's9', doctorId: '4', date: getOffsetDate(0), startTime: '10:30', endTime: '11:00', isBooked: false },
    { id: 's10', doctorId: '4', date: getOffsetDate(0), startTime: '16:00', endTime: '16:30', isBooked: false },
    { id: 's11', doctorId: '4', date: getOffsetDate(2), startTime: '11:30', endTime: '12:00', isBooked: false },
    { id: 's12', doctorId: '4', date: getOffsetDate(4), startTime: '14:30', endTime: '15:00', isBooked: false },

    // Dr. Elena Petrova (ID: '6')
    { id: 's13', doctorId: '6', date: getOffsetDate(0), startTime: '09:00', endTime: '09:30', isBooked: false },
    { id: 's14', doctorId: '6', date: getOffsetDate(1), startTime: '10:00', endTime: '10:30', isBooked: false },
    { id: 's15', doctorId: '6', date: getOffsetDate(3), startTime: '13:00', endTime: '13:30', isBooked: false },
    { id: 's16', doctorId: '6', date: getOffsetDate(6), startTime: '15:30', endTime: '16:00', isBooked: false },
  ]);

  const specialties = [
    'All specialties',
    'Cardiology',
    'Neurology',
    'Pediatrics',
    'Orthopedics',
    'Dermatology',
    'General Practice',
  ];

  const doctorsList: Doctor[] = [
    { id: '1', name: 'Dr. Sarah Haddad', specialty: 'Cardiology', bio: 'Specializes in preventive cardiology and heart rhythm disorders.', experience: '14 yrs experience', rating: 4.9, reviewsCount: 312, clinic: 'Meridian Clinic — Downtown', photo: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=300&auto=format&fit=crop&q=80', availableToday: true },
    { id: '2', name: 'Dr. Robert Chen', specialty: 'Cardiology', bio: 'Expert in interventional cardiology and heart failure management.', experience: '18 yrs experience', rating: 4.8, reviewsCount: 245, clinic: 'City Heart Institute', photo: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=300&auto=format&fit=crop&q=80', availableToday: false },
    { id: '3', name: 'Dr. Maria Garcia', specialty: 'Cardiology', bio: 'Focuses on non-invasive cardiac imaging and hypertension.', experience: '10 yrs experience', rating: 4.7, reviewsCount: 180, clinic: 'St. Jude Cardiac Center', photo: 'https://images.unsplash.com/photo-1594824813566-88855ce78905?w=300&auto=format&fit=crop&q=80', availableToday: true },
    { id: '4', name: 'Dr. James Wilson', specialty: 'Cardiology', bio: 'Adult cardiology specialist with a focus on vascular health.', experience: '15 yrs experience', rating: 4.9, reviewsCount: 290, clinic: 'Metro Health Care', photo: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=300&auto=format&fit=crop&q=80', availableToday: true },
    { id: '5', name: 'Dr. Anita Desai', specialty: 'Cardiology', bio: 'Specialist in echocardiography and preventive heart care.', experience: '12 yrs experience', rating: 4.8, reviewsCount: 210, clinic: 'Meridian Clinic — West', photo: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=300&auto=format&fit=crop&q=80', availableToday: false },
    { id: '6', name: 'Dr. Elena Petrova', specialty: 'Neurology', bio: 'Specializes in headache disorders and neurodegenerative conditions.', experience: '16 yrs experience', rating: 4.9, reviewsCount: 189, clinic: 'Meridian Clinic — Riverside', photo: 'https://images.unsplash.com/photo-1594824813566-88855ce78905?w=300&auto=format&fit=crop&q=80', availableToday: true },
    { id: '7', name: 'Dr. David Miller', specialty: 'Neurology', bio: 'Focuses on stroke care, epilepsy, and movement disorders.', experience: '20 yrs experience', rating: 4.9, reviewsCount: 410, clinic: 'Brain & Spine Institute', photo: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=300&auto=format&fit=crop&q=80', availableToday: true },
    { id: '8', name: 'Dr. Sophia Taylor', specialty: 'Neurology', bio: 'Expert in neuromuscular disorders and neuro-imaging.', experience: '9 yrs experience', rating: 4.6, reviewsCount: 130, clinic: 'Neuro Health Center', photo: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=300&auto=format&fit=crop&q=80', availableToday: false },
    { id: '9', name: 'Dr. Vikram Patel', specialty: 'Neurology', bio: 'Specialized care for Parkinson disease and chronic migraines.', experience: '13 yrs experience', rating: 4.8, reviewsCount: 275, clinic: 'City General Hospital', photo: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=300&auto=format&fit=crop&q=80', availableToday: true },
    { id: '10', name: 'Dr. Olivia Brown', specialty: 'Neurology', bio: 'Focused on memory disorders and cognitive rehabilitation.', experience: '11 yrs experience', rating: 4.7, reviewsCount: 160, clinic: 'Meridian Clinic — East', photo: 'https://images.unsplash.com/photo-1594824813566-88855ce78905?w=300&auto=format&fit=crop&q=80', availableToday: false },
  ];

  const filteredDoctors = useMemo(() => {
    return doctorsList
      .filter((doc) => {
        const matchesSearch =
          doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          doc.specialty.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesSpecialty =
          selectedSpecialty === 'All specialties' || doc.specialty === selectedSpecialty;
        const matchesAvailability = !onlyAvailableToday || doc.availableToday;

        return matchesSearch && matchesSpecialty && matchesAvailability;
      })
      .sort((a, b) => {
        if (sortBy === 'Highest rated') return b.rating - a.rating;
        if (sortBy === 'Most experienced') return parseInt(b.experience) - parseInt(a.experience);
        return 0;
      });
  }, [searchTerm, selectedSpecialty, sortBy, onlyAvailableToday]);

  const doctorAvailableSlots = useMemo(() => {
    if (!selectedDoctorForBooking) return [];

    return slots.filter((slot) => {
      if (slot.doctorId !== selectedDoctorForBooking.id || slot.isBooked) return false;

      const isWithin30Days = isValidSlotDate(slot.date);

      if (slot.date === getMinBookingDate()) {
        const now = new Date();
        const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        return isWithin30Days && slot.startTime >= currentTime;
      }

      return isWithin30Days;
    });
  }, [selectedDoctorForBooking, slots]);

  const handleBookAppointment = () => {
    if (!selectedSlot) return;

    setSlots((prev) =>
      prev.map((s) => (s.id === selectedSlot ? { ...s, isBooked: true } : s))
    );
    setBookingSuccess(true);
    setTimeout(() => {
      setBookingSuccess(false);
      setSelectedDoctorForBooking(null);
      setSelectedSlot(null);
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-[#F7F9FC] font-sans">
      {/* Top Navigation Bar */}
      <header className="bg-[#0B192C] text-white px-8 py-4 flex justify-between items-center shadow-md">
        <div className="flex items-center gap-2">
          <span className="text-xl font-extrabold tracking-tight text-blue-400">Schedula</span>
          <span className="text-xs bg-slate-800 text-slate-300 px-2 py-0.5 rounded">Healthcare Portal</span>
        </div>
        <div className="flex gap-3 items-center">
          {isLoggedIn ? (
            <div className="flex items-center gap-3">
              {userEmail && (
                <span className="text-xs text-slate-300 bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700">
                  👤 {userEmail}
                </span>
              )}
              <button
                onClick={handleLogout}
                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-xs font-semibold transition-all"
              >
                Logout
              </button>
            </div>
          ) : (
            <>
              <Link
                href="/patient/login"
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-xs font-semibold transition-all"
              >
                Patient Login
              </Link>
              <Link
                href="/patient/register"
                className="bg-slate-700 hover:bg-slate-800 text-white px-4 py-2 rounded-lg text-xs font-semibold transition-all"
              >
                Register
              </Link>
            </>
          )}
          <Link
            href="/doctors/login"
            className="bg-slate-800 hover:bg-slate-900 border border-slate-700 text-white px-4 py-2 rounded-lg text-xs font-semibold transition-all ml-1"
          >
            Doctor Portal
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        
        {/* Search & Filter Component */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            
            {/* Search Box */}
            <div className="md:col-span-5">
              <label className="block text-xs font-bold text-slate-600 mb-1">Search</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search doctor name or specialty"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-blue-500 bg-slate-50/50"
                />
                <span className="absolute left-3 top-2.5 text-slate-400 text-sm">🔍</span>
              </div>
            </div>

            {/* Specialty Dropdown */}
            <div className="md:col-span-3">
              <label className="block text-xs font-bold text-slate-600 mb-1">Specialty</label>
              <select
                value={selectedSpecialty}
                onChange={(e) => setSelectedSpecialty(e.target.value)}
                className="w-full p-2 text-sm border border-slate-200 rounded-xl focus:outline-blue-500 bg-slate-50/50 text-slate-700 font-medium"
              >
                {specialties.map((spec) => (
                  <option key={spec} value={spec}>
                    {spec}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort Dropdown */}
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-600 mb-1">Sort by</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full p-2 text-sm border border-slate-200 rounded-xl focus:outline-blue-500 bg-slate-50/50 text-slate-700"
              >
                <option>Recommended</option>
                <option>Highest rated</option>
                <option>Most experienced</option>
              </select>
            </div>

            {/* Available Today Checkbox */}
            <div className="md:col-span-2 flex items-center pt-5">
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyAvailableToday}
                  onChange={(e) => setOnlyAvailableToday(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4"
                />
                Available today
              </label>
            </div>

          </div>
        </div>

        {/* Dynamic Count Header */}
        <div className="text-xs font-semibold text-slate-500">
          {filteredDoctors.length} doctors available {selectedSpecialty !== 'All specialties' && `in ${selectedSpecialty}`}
        </div>

        {/* Doctors Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filteredDoctors.map((doc) => (
            <div
              key={doc.id}
              className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-start gap-4 mb-3">
                  <img
                    src={doc.photo}
                    alt={doc.name}
                    className="w-16 h-16 rounded-xl object-cover border border-slate-100"
                  />
                  <div>
                    <h3 className="font-bold text-slate-800 text-base">{doc.name}</h3>
                    <p className="text-xs font-semibold text-blue-600">{doc.specialty}</p>
                  </div>
                </div>

                <p className="text-xs text-slate-600 line-clamp-2 mb-3 leading-relaxed">
                  {doc.bio}
                </p>

                <div className="text-[11px] text-slate-500 space-y-1 mb-2">
                  <p>{doc.experience} • <span className="font-semibold text-slate-700">★ {doc.rating}</span> ({doc.reviewsCount})</p>
                  <p className="text-slate-400">{doc.clinic}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-between items-center">
                {doc.availableToday ? (
                  <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
                    Available today
                  </span>
                ) : (
                  <span className="text-xs text-slate-400">Next available tomorrow</span>
                )}

                <button
                  onClick={() => setSelectedDoctorForBooking(doc)}
                  className="text-xs font-semibold text-slate-700 hover:text-blue-600 bg-slate-100 hover:bg-blue-50 px-3.5 py-2 rounded-xl transition-all"
                >
                  View profile & Book
                </button>
              </div>
            </div>
          ))}
        </div>

      </main>

      {/* Booking Modal / Drawer */}
      {selectedDoctorForBooking && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-xl relative">
            <button
              onClick={() => setSelectedDoctorForBooking(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 font-bold"
            >
              ✕
            </button>

            <div className="flex gap-4 items-center">
              <img
                src={selectedDoctorForBooking.photo}
                alt={selectedDoctorForBooking.name}
                className="w-14 h-14 rounded-xl object-cover"
              />
              <div>
                <h3 className="font-bold text-gray-900 text-lg">{selectedDoctorForBooking.name}</h3>
                <p className="text-xs text-blue-600 font-semibold">{selectedDoctorForBooking.specialty}</p>
              </div>
            </div>

            <div className="border-t pt-4">
              <h4 className="text-sm font-bold text-slate-800 mb-1">Select Available Time Slot</h4>
              <p className="text-[11px] text-slate-500 mb-3">
                Showing available slots from <span className="font-bold">{getMinBookingDate()}</span> to <span className="font-bold">{getMaxBookingDate()}</span> (Next 30 Days).
              </p>

              {doctorAvailableSlots.length > 0 ? (
                <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
                  {doctorAvailableSlots.map((slot) => (
                    <button
                      key={slot.id}
                      onClick={() => setSelectedSlot(slot.id)}
                      className={`p-2.5 rounded-xl text-xs border font-medium transition-all text-left ${
                        selectedSlot === slot.id
                          ? 'border-blue-600 bg-blue-50 text-blue-600 font-bold'
                          : 'border-slate-200 hover:border-slate-300 text-slate-700'
                      }`}
                    >
                      📅 {slot.date} <br />
                      ⏰ {slot.startTime} - {slot.endTime}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="bg-slate-50 border border-slate-200 text-slate-600 text-xs p-4 rounded-xl text-center font-medium">
                  No slots available for this doctor.
                </div>
              )}
            </div>

            {bookingSuccess && (
              <div className="bg-emerald-50 text-emerald-700 p-3 rounded-xl text-xs font-semibold text-center border border-emerald-200">
                ✅ Appointment successfully booked!
              </div>
            )}

            <button
              disabled={!selectedSlot}
              onClick={handleBookAppointment}
              className={`w-full py-2.5 rounded-xl text-xs font-semibold text-white transition-all ${
                selectedSlot ? 'bg-blue-600 hover:bg-blue-700' : 'bg-slate-300 cursor-not-allowed'
              }`}
            >
              Confirm Appointment
            </button>
          </div>
        </div>
      )}
    </div>
  );
}