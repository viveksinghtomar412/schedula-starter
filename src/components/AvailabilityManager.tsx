'use client';

import { useState } from 'react';
import { TimeSlot } from '@/types/slot';

export default function AvailabilityManager() {
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [isRecurring, setIsRecurring] = useState(false);
  const [date, setDate] = useState('');
  const [recurringDay, setRecurringDay] = useState('Monday');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');

  const handleAddSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!startTime || !endTime || (!isRecurring && !date)) return;

    const newSlot: TimeSlot = {
      id: Date.now().toString(),
      doctorId: 'doc_123',
      date: isRecurring ? 'Every Week' : date,
      startTime,
      endTime,
      isRecurring,
      recurringDay: isRecurring ? recurringDay : undefined,
      isBooked: false,
    };

    setSlots([...slots, newSlot]);
    setDate('');
    setStartTime('');
    setEndTime('');
  };

  const handleDeleteSlot = (id: string) => {
    setSlots(slots.filter((slot) => slot.id !== id));
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 mt-6">
      <h3 className="text-xl font-bold text-gray-800 mb-4">Manage Appointment Availability</h3>

      {/* Slot Creation Form */}
      <form onSubmit={handleAddSlot} className="space-y-4 mb-8">
        <div className="flex items-center gap-2 mb-2">
          <input
            type="checkbox"
            id="recurring"
            checked={isRecurring}
            onChange={(e) => setIsRecurring(e.target.checked)}
            className="w-4 h-4 text-blue-600 rounded"
          />
          <label htmlFor="recurring" className="text-sm font-medium text-gray-700">
            Set as Recurring Slot (Weekly)
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {!isRecurring ? (
            <div>
              <label className="block text-sm font-medium text-gray-700">Select Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required={!isRecurring}
                className="mt-1 w-full p-2 border rounded-md text-gray-900"
              />
            </div>
          ) : (
            <div>
              <label className="block text-sm font-medium text-gray-700">Select Day</label>
              <select
                value={recurringDay}
                onChange={(e) => setRecurringDay(e.target.value)}
                className="mt-1 w-full p-2 border rounded-md text-gray-900"
              >
                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => (
                  <option key={day} value={day}>{day}</option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700">Start Time</label>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              required
              className="mt-1 w-full p-2 border rounded-md text-gray-900"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">End Time</label>
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              required
              className="mt-1 w-full p-2 border rounded-md text-gray-900"
            />
          </div>
        </div>

        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded-md font-semibold hover:bg-blue-700 transition"
        >
          Add Slot
        </button>
      </form>

      {/* Slots List */}
      <div className="border-t pt-4">
        <h4 className="font-semibold text-gray-700 mb-3">Created Slots</h4>
        {slots.length === 0 ? (
          <p className="text-gray-500 text-sm">Abhi koi slots add nahi kiye gaye hain.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {slots.map((slot) => (
              <div key={slot.id} className="p-3 border rounded-lg flex justify-between items-center bg-gray-50">
                <div>
                  <p className="font-medium text-gray-800">
                    {slot.isRecurring ? `Every ${slot.recurringDay}` : slot.date}
                  </p>
                  <p className="text-sm text-gray-600">{slot.startTime} - {slot.endTime}</p>
                </div>
                <button
                  onClick={() => handleDeleteSlot(slot.id)}
                  className="text-red-600 hover:text-red-800 text-sm font-semibold"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}