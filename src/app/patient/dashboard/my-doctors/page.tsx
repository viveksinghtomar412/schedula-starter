"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useAppointments } from "../../../../Context/AppointmentContext";

interface Doctor {
  id: string;
  name: string;
  specialty: string;
  experience: string;
  fee: number;
  rating: number;
  available: boolean;
}

const doctors: Doctor[] = [
  {
    id: "doctor_001",
    name: "Dr. Rajesh Sharma",
    specialty: "Cardiologist",
    experience: "12 Years",
    fee: 800,
    rating: 4.8,
    available: true,
  },
  {
    id: "doctor_002",
    name: "Dr. Priya Verma",
    specialty: "Dermatologist",
    experience: "9 Years",
    fee: 600,
    rating: 4.7,
    available: true,
  },
  {
    id: "doctor_003",
    name: "Dr. Amit Gupta",
    specialty: "General Physician",
    experience: "15 Years",
    fee: 500,
    rating: 4.9,
    available: true,
  },
];

export default function MyDoctorsPage() {
  const { appointments } = useAppointments();

  const patientId = "patient_001";

  const myDoctors = useMemo(() => {
    const patientAppointments = appointments.filter(
      (appointment) =>
        appointment.patientId === patientId &&
        appointment.status !== "cancelled" &&
        appointment.status !== "rejected"
    );

    const doctorIds = Array.from(
      new Set(
        patientAppointments.map(
          (appointment) => appointment.doctorId
        )
      )
    );

    return doctors.filter((doctor) =>
      doctorIds.includes(doctor.id)
    );
  }, [appointments]);

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              My Doctors
            </h1>
            <p className="mt-1 text-gray-600">
              Doctors you have consulted or booked appointments with
            </p>
          </div>

          <Link
            href="/patient/dashboard/find-doctor"
            className="inline-flex w-fit items-center justify-center rounded-lg bg-blue-600 px-5 py-3 font-medium text-white transition hover:bg-blue-700"
          >
            + Find a Doctor
          </Link>
        </div>

        {/* Doctor Count */}
        <div className="mb-6 rounded-xl border border-blue-100 bg-blue-50 p-5">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-600 text-xl text-white">
              👨‍⚕️
            </div>

            <div>
              <p className="text-sm text-gray-600">
                Total Doctors
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {myDoctors.length}
              </p>
            </div>
          </div>
        </div>

        {/* Doctors */}
        {myDoctors.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center shadow-sm">
            <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-blue-50 text-4xl">
              👨‍⚕️
            </div>

            <h2 className="text-xl font-semibold text-gray-900">
              No Doctors Yet
            </h2>

            <p className="mx-auto mt-2 max-w-md text-gray-600">
              You haven't booked an appointment with any doctor yet.
              Find a doctor and book your first appointment.
            </p>

            <Link
              href="/patient/dashboard/find-doctor"
              className="mt-6 inline-flex rounded-lg bg-blue-600 px-6 py-3 font-medium text-white transition hover:bg-blue-700"
            >
              Find a Doctor
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {myDoctors.map((doctor) => (
              <div
                key={doctor.id}
                className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                {/* Doctor Profile */}
                <div className="flex items-start gap-4">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-blue-100 text-2xl">
                    👨‍⚕️
                  </div>

                  <div className="min-w-0 flex-1">
                    <h2 className="truncate text-lg font-bold text-gray-900">
                      {doctor.name}
                    </h2>

                    <p className="mt-1 text-sm font-medium text-blue-600">
                      {doctor.specialty}
                    </p>

                    <div className="mt-2 flex items-center gap-1 text-sm text-gray-600">
                      <span>⭐</span>
                      <span>{doctor.rating}</span>
                    </div>
                  </div>
                </div>

                {/* Details */}
                <div className="mt-6 space-y-3 border-t border-gray-100 pt-5">
                  <div className="flex justify-between">
                    <span className="text-gray-500">
                      Experience
                    </span>
                    <span className="font-medium text-gray-900">
                      {doctor.experience}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-gray-500">
                      Consultation Fee
                    </span>
                    <span className="font-semibold text-gray-900">
                      ₹{doctor.fee}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">
                      Status
                    </span>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        doctor.available
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {doctor.available
                        ? "Available"
                        : "Unavailable"}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-6 grid grid-cols-2 gap-3">
                  <Link
                    href={`/patient/dashboard/book?doctorId=${doctor.id}`}
                    className="rounded-lg bg-blue-600 px-4 py-3 text-center text-sm font-medium text-white transition hover:bg-blue-700"
                  >
                    Book Again
                  </Link>

                  <Link
                    href="/patient/dashboard/appointments"
                    className="rounded-lg border border-gray-300 px-4 py-3 text-center text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                  >
                    Appointments
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}