export type AppointmentStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'UPCOMING'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'MISSED';

export type AppointmentType = 'In-Person' | 'Video Call';

export interface Appointment {
  id: string;

  doctorId: string;
  doctorName: string;
  doctorSpecialty: string;
  doctorPhoto: string;

  patientName: string;
  patientPhone: string;
  patientEmail: string;

  date: string; // YYYY-MM-DD
  timeSlot: string; // e.g. 10:00 AM
  endTime: string; // e.g. 11:00 AM

  type: AppointmentType;
  status: AppointmentStatus;

  prescriptionUrl?: string;
  hasPrescription: boolean;

  reason?: string;
  room?: string;
}