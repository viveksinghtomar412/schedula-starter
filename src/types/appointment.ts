export type AppointmentStatus =
  | "pending"
  | "confirmed"
  | "completed"
  | "cancelled"
  | "rejected"
  | "missed";

export interface PrescriptionMedicine {
  id: string;
  name: string;
  dosage: string;
  duration: string;
  frequency?: string;
  instructions?: string;
}

export interface Prescription {
  id: string;

  // Connection
  appointmentId: string;
  doctorId: string;
  patientId: string;

  // Prescription Details
  diagnosis: string;
  medicines: PrescriptionMedicine[];
  instructions?: string;

  // Dates
  issuedAt: string;
  updatedAt: string;
}

export interface Appointment {
  id: string;

  // Doctor & Patient Connection
  doctorId: string;
  patientId: string;

  doctorName: string;
  patientName: string;

  // Appointment Details
  date: string;
  startTime: string;
  endTime: string;

  reason?: string;
  notes?: string;

  // Appointment Status
  status: AppointmentStatus;

  // Prescription
  prescription?: Prescription;

  // Review
  review?: AppointmentReview;

  // Tracking
  createdAt: string;
  updatedAt: string;
}

export interface AppointmentReview {
  id: string;

  appointmentId: string;
  doctorId: string;
  patientId: string;

  rating: number;
  comment?: string;

  createdAt: string;
}