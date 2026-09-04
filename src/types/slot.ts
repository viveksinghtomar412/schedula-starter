export type SlotStatus =
  | "available"
  | "booked"
  | "blocked";

export interface TimeSlot {
  id: string;

  doctorId: string;

  date: string;
  startTime: string;
  endTime: string;

  status: SlotStatus;

  appointmentId?: string;

  createdAt: string;
  updatedAt: string;
}

export interface DoctorAvailability {
  id: string;

  doctorId: string;

  dayOfWeek: string;

  startTime: string;
  endTime: string;

  slotDuration: number;

  isAvailable: boolean;

  createdAt: string;
  updatedAt: string;
}