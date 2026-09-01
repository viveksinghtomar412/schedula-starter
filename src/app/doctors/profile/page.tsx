'use client';

import { useState } from 'react';
import { getMinBookingDate, getMaxBookingDate } from '@/lib/date-utils';

export default function DoctorProfilePage() {
  const [slotDate, setSlotDate] = useState(getMinBookingDate());
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('09:30');

  const handleCreateSlot = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('New Slot Created:', { date: slotDate, startTime, endTime, isBooked: false });
  };

  return (
    <div className="p-6 max-w-4xl mx-auto bg-white rounded-lg shadow">
      <h2 className="text-2xl font-bold mb-4 text-gray-800">Manage Availability Slots</h2>
      
      <form onSubmit={handleCreateSlot} className="flex gap-4 items-end mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700">Select Date</label>
          <input
            type="date"
            min={getMinBookingDate()}
            max={getMaxBookingDate()}
            value={slotDate}
            onChange={(e) => setSlotDate(e.target.value)}
            className="mt-1 p-2 border rounded-md text-gray-900"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Start Time</label>
          <input
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            className="mt-1 p-2 border rounded-md text-gray-900"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">End Time</label>
          <input
            type="time"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            className="mt-1 p-2 border rounded-md text-gray-900"
            required
          />
        </div>

        <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700">
          Add Slot
        </button>
      </form>
    </div>
  );
}