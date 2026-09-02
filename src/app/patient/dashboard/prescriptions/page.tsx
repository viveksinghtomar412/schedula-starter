"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useAppointments } from "../../../../Context/AppointmentContext";

interface Prescription {
  id: string;
  appointmentId: string;
  patientId: string;
  doctorId: string;
  doctorName: string;
  specialty: string;
  date: string;
  diagnosis: string;
  medicines: {
    name: string;
    dosage: string;
    frequency: string;
    duration: string;
    instructions: string;
  }[];
  advice: string;
  followUpDate?: string;
}

const samplePrescriptions: Prescription[] = [
  {
    id: "prescription_001",
    appointmentId: "appointment_001",
    patientId: "patient_001",
    doctorId: "doctor_001",
    doctorName: "Dr. Rajesh Sharma",
    specialty: "Cardiologist",
    date: "2026-09-01",
    diagnosis: "Mild hypertension",
    medicines: [
      {
        name: "Amlodipine 5mg",
        dosage: "5 mg",
        frequency: "Once daily",
        duration: "30 Days",
        instructions: "Take after breakfast",
      },
      {
        name: "Atorvastatin 10mg",
        dosage: "10 mg",
        frequency: "Once daily",
        duration: "30 Days",
        instructions: "Take after dinner",
      },
    ],
    advice:
      "Reduce salt intake, exercise regularly and maintain a healthy diet.",
    followUpDate: "2026-10-01",
  },
];

export default function PrescriptionsPage() {
  const { appointments } = useAppointments();

  const patientId = "patient_001";

  const prescriptions = useMemo(() => {
    const completedAppointments = appointments.filter(
      (appointment) =>
        appointment.patientId === patientId &&
        appointment.status === "completed"
    );

    const completedAppointmentIds = completedAppointments.map(
      (appointment) => appointment.id
    );

    const contextPrescriptions = completedAppointments.map(
      (appointment, index) => ({
        id: `generated_${appointment.id}`,
        appointmentId: appointment.id,
        patientId: appointment.patientId,
        doctorId: appointment.doctorId,
        doctorName:
          appointment.doctorName ||
          (typeof appointment.doctor === "object"
            ? appointment.doctor?.name
            : appointment.doctor) ||
          "Doctor",
        specialty:
          appointment.specialty ||
          appointment.doctorSpecialty ||
          (typeof appointment.doctor === "object"
            ? appointment.doctor?.specialty
            : "") ||
          "General Physician",
        date: appointment.date,
        diagnosis: "Consultation completed",
        medicines: [],
        advice:
          "Follow the instructions provided by your doctor.",
        followUpDate: undefined,
      }));

    const existingSamplePrescriptions = samplePrescriptions.filter(
      (prescription) =>
        prescription.patientId === patientId &&
        !completedAppointmentIds.includes(
          prescription.appointmentId
        )
    );

    return [
      ...contextPrescriptions,
      ...existingSamplePrescriptions,
    ];
  }, [appointments]);

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Prescriptions
            </h1>

            <p className="mt-1 text-gray-600">
              View and manage your prescriptions
            </p>
          </div>

          <Link
            href="/patient/dashboard/appointments"
            className="inline-flex w-fit items-center justify-center rounded-lg bg-blue-600 px-5 py-3 font-medium text-white transition hover:bg-blue-700"
          >
            View Appointments
          </Link>
        </div>

        {/* Summary */}
        <div className="mb-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">
              Total Prescriptions
            </p>

            <p className="mt-1 text-3xl font-bold text-gray-900">
              {prescriptions.length}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">
              Completed Consultations
            </p>

            <p className="mt-1 text-3xl font-bold text-gray-900">
              {
                appointments.filter(
                  (appointment) =>
                    appointment.patientId === patientId &&
                    appointment.status === "completed"
                ).length
              }
            </p>
          </div>
        </div>

        {/* Prescription List */}
        {prescriptions.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center shadow-sm">
            <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-blue-50 text-4xl">
              💊
            </div>

            <h2 className="text-xl font-semibold text-gray-900">
              No Prescriptions Yet
            </h2>

            <p className="mx-auto mt-2 max-w-md text-gray-600">
              Your prescriptions will appear here after your
              consultation is completed.
            </p>

            <Link
              href="/patient/dashboard/appointments"
              className="mt-6 inline-flex rounded-lg bg-blue-600 px-6 py-3 font-medium text-white transition hover:bg-blue-700"
            >
              View Appointments
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {prescriptions.map((prescription) => (
              <div
                key={prescription.id}
                className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
              >
                {/* Prescription Header */}
                <div className="flex flex-col gap-4 border-b border-gray-200 bg-gray-50 p-6 md:flex-row md:items-center md:justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-2xl">
                      💊
                    </div>

                    <div>
                      <h2 className="text-lg font-bold text-gray-900">
                        {prescription.doctorName}
                      </h2>

                      <p className="text-sm text-blue-600">
                        {prescription.specialty}
                      </p>

                      <p className="mt-1 text-sm text-gray-500">
                        Prescription Date:{" "}
                        {new Date(
                          prescription.date
                        ).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                  </div>

                  <span className="w-fit rounded-full bg-green-100 px-4 py-2 text-sm font-medium text-green-700">
                    Prescription Active
                  </span>
                </div>

                {/* Body */}
                <div className="p-6">
                  {/* Diagnosis */}
                  <div className="mb-6">
                    <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-gray-500">
                      Diagnosis
                    </h3>

                    <div className="rounded-lg bg-blue-50 p-4 text-gray-900">
                      {prescription.diagnosis}
                    </div>
                  </div>

                  {/* Medicines */}
                  <div className="mb-6">
                    <h3 className="mb-3 text-lg font-semibold text-gray-900">
                      Medicines
                    </h3>

                    {prescription.medicines.length === 0 ? (
                      <div className="rounded-lg border border-gray-200 p-4 text-sm text-gray-500">
                        Medicine details will be added by the doctor.
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[700px] border-collapse">
                          <thead>
                            <tr className="border-b border-gray-200 text-left">
                              <th className="px-4 py-3 text-sm font-semibold text-gray-600">
                                Medicine
                              </th>

                              <th className="px-4 py-3 text-sm font-semibold text-gray-600">
                                Dosage
                              </th>

                              <th className="px-4 py-3 text-sm font-semibold text-gray-600">
                                Frequency
                              </th>

                              <th className="px-4 py-3 text-sm font-semibold text-gray-600">
                                Duration
                              </th>

                              <th className="px-4 py-3 text-sm font-semibold text-gray-600">
                                Instructions
                              </th>
                            </tr>
                          </thead>

                          <tbody>
                            {prescription.medicines.map(
                              (medicine, index) => (
                                <tr
                                  key={`${medicine.name}-${index}`}
                                  className="border-b border-gray-100 last:border-0"
                                >
                                  <td className="px-4 py-4 font-medium text-gray-900">
                                    {medicine.name}
                                  </td>

                                  <td className="px-4 py-4 text-gray-600">
                                    {medicine.dosage}
                                  </td>

                                  <td className="px-4 py-4 text-gray-600">
                                    {medicine.frequency}
                                  </td>

                                  <td className="px-4 py-4 text-gray-600">
                                    {medicine.duration}
                                  </td>

                                  <td className="px-4 py-4 text-gray-600">
                                    {medicine.instructions}
                                  </td>
                                </tr>
                              )
                            )}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  {/* Doctor Advice */}
                  <div className="mb-6">
                    <h3 className="mb-2 text-lg font-semibold text-gray-900">
                      Doctor's Advice
                    </h3>

                    <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 text-gray-700">
                      {prescription.advice}
                    </div>
                  </div>

                  {/* Follow Up */}
                  {prescription.followUpDate && (
                    <div className="rounded-lg border border-blue-100 bg-blue-50 p-4">
                      <p className="text-sm text-gray-600">
                        Recommended Follow-up
                      </p>

                      <p className="mt-1 font-semibold text-blue-700">
                        {new Date(
                          prescription.followUpDate
                        ).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "long",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="mt-6 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="rounded-lg border border-gray-300 px-5 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                    >
                      🖨️ Print Prescription
                    </button>

                    <Link
                      href="/patient/dashboard/appointments"
                      className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-blue-700"
                    >
                      View Appointment
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}