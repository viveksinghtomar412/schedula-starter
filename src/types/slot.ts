export interface TimeSlot {
  id: string;
  doctorId: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  isRecurring: boolean;
  recurringDay?: string; // 'Monday', 'Tuesday', etc.
  isBooked: boolean;
}