export type UserRole = "doctor" | "patient";

export interface Doctor {
  id: string;

  // Personal Information
  name: string;
  email: string;
  phone: string;
  dateOfBirth?: string;
  gender?: string;

  // Professional Information
  specialization: string;
  qualification: string;
  experience: number;
  registrationNumber?: string;

  // Contact / Practice
  clinicName?: string;
  clinicAddress?: string;

  // Profile
  profileImage?: string;
  bio?: string;

  // Availability
  availableDays?: string[];
  consultationFee?: number;

  // Account
  password?: string;
  role: "doctor";

  createdAt: string;
  updatedAt: string;
}

export interface Patient {
  id: string;

  // Personal Information
  name: string;
  email: string;
  phone: string;
  dateOfBirth?: string;
  gender?: string;

  // Physical Details
  height?: string;
  weight?: string;
  bloodGroup?: string;

  // Medical Information
  medicalConditions?: string[];
  allergies?: string[];
  currentMedications?: string[];

  // Insurance
  insuranceProvider?: string;
  insurancePolicyNumber?: string;

  // Emergency Contact
  emergencyContactName?: string;
  emergencyContactRelationship?: string;
  emergencyContactPhone?: string;

  // Account
  password?: string;
  role: "patient";

  createdAt: string;
  updatedAt: string;
}

export type User = Doctor | Patient;