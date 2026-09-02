"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import { Doctor, Patient, User } from "../types/doctor";

interface AuthContextType {
  currentUser: User | null;

  doctors: Doctor[];
  patients: Patient[];

  registerDoctor: (
    doctor: Omit<
      Doctor,
      "id" | "createdAt" | "updatedAt" | "role"
    >
  ) => boolean;

  registerPatient: (
    patient: Omit<
      Patient,
      "id" | "createdAt" | "updatedAt" | "role"
    >
  ) => boolean;

  login: (
    email: string,
    password: string,
    role: "doctor" | "patient"
  ) => boolean;

  logout: () => void;

  updateDoctor: (
    id: string,
    data: Partial<Doctor>
  ) => void;

  updatePatient: (
    id: string,
    data: Partial<Patient>
  ) => void;
}

const AuthContext =
  createContext<AuthContextType | undefined>(
    undefined
  );

const DOCTORS_KEY = "doctor_portal_doctors";
const PATIENTS_KEY = "doctor_portal_patients";
const CURRENT_USER_KEY =
  "doctor_portal_current_user";

export function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [doctors, setDoctors] = useState<Doctor[]>(
    []
  );

  const [patients, setPatients] = useState<
    Patient[]
  >([]);

  const [currentUser, setCurrentUser] =
    useState<User | null>(null);

  // Load saved data
  useEffect(() => {
    try {
      const savedDoctors =
        localStorage.getItem(DOCTORS_KEY);

      const savedPatients =
        localStorage.getItem(PATIENTS_KEY);

      const savedUser =
        localStorage.getItem(
          CURRENT_USER_KEY
        );

      if (savedDoctors) {
        setDoctors(
          JSON.parse(savedDoctors)
        );
      }

      if (savedPatients) {
        setPatients(
          JSON.parse(savedPatients)
        );
      }

      if (savedUser) {
        setCurrentUser(
          JSON.parse(savedUser)
        );
      }
    } catch (error) {
      console.error(
        "Failed to load authentication data:",
        error
      );
    }
  }, []);

  // Save doctors
  useEffect(() => {
    try {
      localStorage.setItem(
        DOCTORS_KEY,
        JSON.stringify(doctors)
      );
    } catch (error) {
      console.error(
        "Failed to save doctors:",
        error
      );
    }
  }, [doctors]);

  // Save patients
  useEffect(() => {
    try {
      localStorage.setItem(
        PATIENTS_KEY,
        JSON.stringify(patients)
      );
    } catch (error) {
      console.error(
        "Failed to save patients:",
        error
      );
    }
  }, [patients]);

  // Save current user
  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem(
          CURRENT_USER_KEY,
          JSON.stringify(currentUser)
        );
      } else {
        localStorage.removeItem(
          CURRENT_USER_KEY
        );
      }
    } catch (error) {
      console.error(
        "Failed to save current user:",
        error
      );
    }
  }, [currentUser]);

  // Doctor Registration
  // IMPORTANT:
  // Doctor ID = Doctor Email
  const registerDoctor = (
    doctorData: Omit<
      Doctor,
      "id" | "createdAt" | "updatedAt" | "role"
    >
  ): boolean => {
    const normalizedEmail =
      doctorData.email
        .trim()
        .toLowerCase();

    const emailExists = doctors.some(
      (doctor) =>
        doctor.email
          .trim()
          .toLowerCase() ===
        normalizedEmail
    );

    if (emailExists) {
      return false;
    }

    const now =
      new Date().toISOString();

    const newDoctor: Doctor = {
      ...doctorData,

      // Doctor ID is email
      id: normalizedEmail,

      role: "doctor",

      createdAt: now,
      updatedAt: now,
    };

    setDoctors((prev) => [
      ...prev,
      newDoctor,
    ]);

    return true;
  };

  // Patient Registration
  const registerPatient = (
    patientData: Omit<
      Patient,
      "id" | "createdAt" | "updatedAt" | "role"
    >
  ): boolean => {
    const normalizedEmail =
      patientData.email
        .trim()
        .toLowerCase();

    const emailExists = patients.some(
      (patient) =>
        patient.email
          .trim()
          .toLowerCase() ===
        normalizedEmail
    );

    if (emailExists) {
      return false;
    }

    const now =
      new Date().toISOString();

    const newPatient: Patient = {
      ...patientData,

      id: `patient_${Date.now()}_${Math.random()
        .toString(36)
        .substring(2, 8)}`,

      role: "patient",

      createdAt: now,
      updatedAt: now,
    };

    setPatients((prev) => [
      ...prev,
      newPatient,
    ]);

    return true;
  };

  // Login
  const login = (
    email: string,
    password: string,
    role: "doctor" | "patient"
  ): boolean => {
    const normalizedEmail =
      email.trim().toLowerCase();

    if (role === "doctor") {
      const doctor = doctors.find(
        (item) =>
          item.email
            .trim()
            .toLowerCase() ===
            normalizedEmail &&
          item.password === password
      );

      if (!doctor) {
        return false;
      }

      /*
       * Safety:
       * Existing old doctors may have random IDs.
       * On login we make sure doctor ID becomes email.
       */
      const loggedInDoctor: Doctor = {
        ...doctor,
        id: normalizedEmail,
      };

      setDoctors((prev) =>
        prev.map((item) =>
          item.email
            .trim()
            .toLowerCase() ===
          normalizedEmail
            ? loggedInDoctor
            : item
        )
      );

      setCurrentUser(loggedInDoctor);

      return true;
    }

    const patient = patients.find(
      (item) =>
        item.email
          .trim()
          .toLowerCase() ===
          normalizedEmail &&
        item.password === password
    );

    if (!patient) {
      return false;
    }

    setCurrentUser(patient);

    return true;
  };

  // Logout
  const logout = () => {
    setCurrentUser(null);
  };

  // Update Doctor Profile
  const updateDoctor = (
    id: string,
    data: Partial<Doctor>
  ) => {
    setDoctors((prev) =>
      prev.map((doctor) =>
        doctor.id === id
          ? {
              ...doctor,
              ...data,

              // ID must always remain email
              id: doctor.email
                .trim()
                .toLowerCase(),

              updatedAt:
                new Date().toISOString(),
            }
          : doctor
      )
    );

    setCurrentUser((prev) => {
      if (
        !prev ||
        prev.role !== "doctor" ||
        prev.id !== id
      ) {
        return prev;
      }

      return {
        ...prev,
        ...data,

        // Keep doctor ID as email
        id: prev.email
          .trim()
          .toLowerCase(),

        updatedAt:
          new Date().toISOString(),
      };
    });
  };

  // Update Patient Profile
  const updatePatient = (
    id: string,
    data: Partial<Patient>
  ) => {
    setPatients((prev) =>
      prev.map((patient) =>
        patient.id === id
          ? {
              ...patient,
              ...data,
              updatedAt:
                new Date().toISOString(),
            }
          : patient
      )
    );

    setCurrentUser((prev) => {
      if (
        !prev ||
        prev.role !== "patient" ||
        prev.id !== id
      ) {
        return prev;
      }

      return {
        ...prev,
        ...data,
        updatedAt:
          new Date().toISOString(),
      };
    });
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,

        doctors,
        patients,

        registerDoctor,
        registerPatient,

        login,
        logout,

        updateDoctor,
        updatePatient,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context =
    useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}