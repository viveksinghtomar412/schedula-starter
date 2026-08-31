export interface Doctor {
  id: string;
  name: string;
  email: string;
  phone: string;
  specialization: string;
  experienceYears: number;
  bio: string;
}

export interface DoctorRegisterInput {
  name: string;
  email: string;
  password: string;
  phone: string;
  specialization: string;
  experienceYears: number;
  bio: string;
}

export interface DoctorLoginInput {
  email: string;
  password: string;
}