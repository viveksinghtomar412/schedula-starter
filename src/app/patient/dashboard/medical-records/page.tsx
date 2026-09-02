"use client";

import { useMemo } from "react";
import Link from "next/link";
import jsPDF from "jspdf";
import { useAppointments } from "../../../../Context/AppointmentContext";

interface MedicalRecord {
  id: string;
  date: string;
  doctorName: string;
  specialty: string;
  hospital: string;
  diagnosis: string;
  symptoms: string[];
  treatment: string;
  medicines: {
    name: string;
    dosage: string;
    frequency: string;
    duration: string;
  }[];
  vitals: {
    bloodPressure: string;
    heartRate: string;
    temperature: string;
    weight: string;
    oxygen: string;
  };
  labReports: {
    test: string;
    result: string;
    status: string;
  }[];
  notes: string;
  followUp: string;
}

const patient = {
  id: "patient_001",
  name: "Vivek Singh",
  age: 22,
  gender: "Male",
  bloodGroup: "B+",
  phone: "+91 98765 43210",
  email: "vivek@example.com",
  dateOfBirth: "12 April 2004",
  address: "Gwalior, Madhya Pradesh, India",
  emergencyContact: "Family Member - +91 98765 43211",
};

const medicalHistory = [
  "No major previous surgery",
  "No known chronic disease",
  "Regular health checkups",
  "Occasional seasonal allergies",
];

const allergies = [
  "No known drug allergy",
  "No known food allergy",
];

const records: MedicalRecord[] = [
  {
    id: "record_001",
    date: "2026-09-01",
    doctorName: "Dr. Rajesh Sharma",
    specialty: "Cardiologist",
    hospital: "MediCare Health Center",
    diagnosis: "Routine cardiovascular consultation",
    symptoms: [
      "Occasional fatigue",
      "Mild headache",
      "No chest pain",
    ],
    treatment:
      "Lifestyle modification, regular exercise and blood pressure monitoring.",
    medicines: [
      {
        name: "Amlodipine 5mg",
        dosage: "5 mg",
        frequency: "Once daily",
        duration: "30 Days",
      },
      {
        name: "Atorvastatin 10mg",
        dosage: "10 mg",
        frequency: "Once daily",
        duration: "30 Days",
      },
    ],
    vitals: {
      bloodPressure: "128/82 mmHg",
      heartRate: "76 bpm",
      temperature: "98.4 °F",
      weight: "68 kg",
      oxygen: "98%",
    },
    labReports: [
      {
        test: "Blood Sugar",
        result: "96 mg/dL",
        status: "Normal",
      },
      {
        test: "Total Cholesterol",
        result: "178 mg/dL",
        status: "Normal",
      },
      {
        test: "Hemoglobin",
        result: "14.2 g/dL",
        status: "Normal",
      },
    ],
    notes:
      "Patient advised to maintain a balanced diet, reduce excessive salt intake and exercise regularly.",
    followUp: "01 October 2026",
  },
  {
    id: "record_002",
    date: "2026-08-15",
    doctorName: "Dr. Priya Verma",
    specialty: "Dermatologist",
    hospital: "MediCare Health Center",
    diagnosis: "Seasonal skin irritation",
    symptoms: [
      "Mild skin dryness",
      "Occasional itching",
    ],
    treatment:
      "Moisturizing treatment and avoidance of known environmental irritants.",
    medicines: [
      {
        name: "Moisturizing Cream",
        dosage: "Apply thin layer",
        frequency: "Twice daily",
        duration: "14 Days",
      },
    ],
    vitals: {
      bloodPressure: "124/80 mmHg",
      heartRate: "74 bpm",
      temperature: "98.2 °F",
      weight: "68 kg",
      oxygen: "99%",
    },
    labReports: [],
    notes:
      "Keep skin hydrated and avoid harsh soaps or products that may cause irritation.",
    followUp: "15 September 2026",
  },
];

export default function MedicalRecordsPage() {
  const { appointments } = useAppointments();

  const patientAppointments = useMemo(() => {
    return appointments.filter(
      (appointment) =>
        appointment.patientId === patient.id
    );
  }, [appointments]);

  const downloadPDF = () => {
    const pdf = new jsPDF();

    let y = 15;

    const addLine = (text: string, size = 10) => {
      pdf.setFontSize(size);

      const lines = pdf.splitTextToSize(
        text,
        175
      );

      if (y + lines.length * 6 > 280) {
        pdf.addPage();
        y = 15;
      }

      pdf.text(lines, 15, y);
      y += lines.length * 6 + 2;
    };

    const addHeading = (text: string) => {
      if (y > 265) {
        pdf.addPage();
        y = 15;
      }

      pdf.setFontSize(14);
      pdf.setFont("helvetica", "bold");
      pdf.text(text, 15, y);
      y += 8;

      pdf.setFont("helvetica", "normal");
    };

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(20);
    pdf.text("MediCare - Medical Record", 15, y);
    y += 12;

    pdf.setFont("helvetica", "normal");

    addLine(
      `Generated on: ${new Date().toLocaleDateString(
        "en-IN"
      )}`
    );

    addHeading("PATIENT INFORMATION");

    addLine(`Patient ID: ${patient.id}`);
    addLine(`Name: ${patient.name}`);
    addLine(`Age: ${patient.age} Years`);
    addLine(`Gender: ${patient.gender}`);
    addLine(`Date of Birth: ${patient.dateOfBirth}`);
    addLine(`Blood Group: ${patient.bloodGroup}`);
    addLine(`Phone: ${patient.phone}`);
    addLine(`Email: ${patient.email}`);
    addLine(`Address: ${patient.address}`);
    addLine(
      `Emergency Contact: ${patient.emergencyContact}`
    );

    addHeading("MEDICAL HISTORY");

    medicalHistory.forEach((item) => {
      addLine(`• ${item}`);
    });

    addHeading("ALLERGIES");

    allergies.forEach((item) => {
      addLine(`• ${item}`);
    });

    addHeading("APPOINTMENT SUMMARY");

    addLine(
      `Total Appointments: ${patientAppointments.length}`
    );

    patientAppointments.forEach((appointment, index) => {
      addLine(
        `${index + 1}. ${appointment.date} - ${
          appointment.doctorName || "Doctor"
        } - ${appointment.status}`
      );
    });

    records.forEach((record, index) => {
      addHeading(
        `MEDICAL RECORD ${index + 1}`
      );

      addLine(`Date: ${record.date}`);
      addLine(`Doctor: ${record.doctorName}`);
      addLine(`Specialty: ${record.specialty}`);
      addLine(`Hospital: ${record.hospital}`);
      addLine(`Diagnosis: ${record.diagnosis}`);

      addLine("Symptoms:");

      record.symptoms.forEach((symptom) => {
        addLine(`• ${symptom}`);
      });

      addLine(`Treatment: ${record.treatment}`);

      addLine("Vitals:");

      addLine(
        `Blood Pressure: ${record.vitals.bloodPressure}`
      );
      addLine(
        `Heart Rate: ${record.vitals.heartRate}`
      );
      addLine(
        `Temperature: ${record.vitals.temperature}`
      );
      addLine(
        `Weight: ${record.vitals.weight}`
      );
      addLine(
        `Oxygen Saturation: ${record.vitals.oxygen}`
      );

      addLine("Medicines:");

      record.medicines.forEach((medicine) => {
        addLine(
          `• ${medicine.name} | ${medicine.dosage} | ${medicine.frequency} | ${medicine.duration}`
        );
      });

      if (record.labReports.length > 0) {
        addLine("Lab Reports:");

        record.labReports.forEach((report) => {
          addLine(
            `• ${report.test}: ${report.result} (${report.status})`
          );
        });
      }

      addLine(`Doctor's Notes: ${record.notes}`);
      addLine(
        `Follow-up Date: ${record.followUp}`
      );

      y += 5;
    });

    addHeading("IMPORTANT NOTE");

    addLine(
      "This medical record is generated from the information available in the MediCare patient portal. It should be reviewed by a qualified healthcare professional before making medical decisions."
    );

    pdf.save(
      `MediCare_Medical_Record_${patient.name.replace(
        /\s+/g,
        "_"
      )}.pdf`
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="mx-auto max-w-7xl">

        {/* HEADER */}
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Medical Records
            </h1>

            <p className="mt-1 text-gray-600">
              Complete medical history, consultations,
              prescriptions and health information
            </p>
          </div>

          <button
            onClick={downloadPDF}
            className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white transition hover:bg-blue-700"
          >
            📄 Download Medical Record PDF
          </button>
        </div>

        {/* PATIENT PROFILE */}
        <div className="mb-6 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-200 bg-blue-50 p-6">
            <h2 className="text-xl font-bold text-gray-900">
              Patient Information
            </h2>
          </div>

          <div className="grid gap-6 p-6 sm:grid-cols-2 lg:grid-cols-4">

            <div>
              <p className="text-sm text-gray-500">
                Patient Name
              </p>
              <p className="mt-1 font-semibold text-gray-900">
                {patient.name}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Patient ID
              </p>
              <p className="mt-1 font-semibold text-gray-900">
                {patient.id}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Age / Gender
              </p>
              <p className="mt-1 font-semibold text-gray-900">
                {patient.age} Years / {patient.gender}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Blood Group
              </p>
              <p className="mt-1 font-semibold text-red-600">
                {patient.bloodGroup}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Date of Birth
              </p>
              <p className="mt-1 font-semibold text-gray-900">
                {patient.dateOfBirth}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Phone
              </p>
              <p className="mt-1 font-semibold text-gray-900">
                {patient.phone}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Email
              </p>
              <p className="mt-1 break-all font-semibold text-gray-900">
                {patient.email}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Emergency Contact
              </p>
              <p className="mt-1 font-semibold text-gray-900">
                {patient.emergencyContact}
              </p>
            </div>

            <div className="sm:col-span-2 lg:col-span-4">
              <p className="text-sm text-gray-500">
                Address
              </p>
              <p className="mt-1 font-semibold text-gray-900">
                {patient.address}
              </p>
            </div>
          </div>
        </div>

        {/* HEALTH OVERVIEW */}
        <div className="mb-6 grid gap-6 lg:grid-cols-2">

          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-xl font-bold text-gray-900">
              Medical History
            </h2>

            <div className="space-y-3">
              {medicalHistory.map((item) => (
                <div
                  key={item}
                  className="flex items-start gap-3 rounded-lg bg-gray-50 p-3"
                >
                  <span className="text-green-600">
                    ✓
                  </span>

                  <span className="text-gray-700">
                    {item}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-xl font-bold text-gray-900">
              Allergies
            </h2>

            <div className="space-y-3">
              {allergies.map((item) => (
                <div
                  key={item}
                  className="flex items-start gap-3 rounded-lg bg-red-50 p-3"
                >
                  <span className="text-red-600">
                    ⚠
                  </span>

                  <span className="text-gray-700">
                    {item}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* APPOINTMENT SUMMARY */}
        <div className="mb-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                Appointment History
              </h2>

              <p className="text-sm text-gray-500">
                Your consultations with doctors
              </p>
            </div>

            <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
              {patientAppointments.length} Appointments
            </span>
          </div>

          {patientAppointments.length === 0 ? (
            <div className="rounded-lg bg-gray-50 p-5 text-center text-gray-500">
              No appointments found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px]">
                <thead>
                  <tr className="border-b border-gray-200 text-left">
                    <th className="px-4 py-3 text-sm text-gray-500">
                      Date
                    </th>
                    <th className="px-4 py-3 text-sm text-gray-500">
                      Doctor
                    </th>
                    <th className="px-4 py-3 text-sm text-gray-500">
                      Specialty
                    </th>
                    <th className="px-4 py-3 text-sm text-gray-500">
                      Time
                    </th>
                    <th className="px-4 py-3 text-sm text-gray-500">
                      Status
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {patientAppointments.map(
                    (appointment) => (
                      <tr
                        key={appointment.id}
                        className="border-b border-gray-100"
                      >
                        <td className="px-4 py-4 text-gray-700">
                          {appointment.date}
                        </td>

                        <td className="px-4 py-4 font-medium text-gray-900">
                          {appointment.doctorName ||
                            "Doctor"}
                        </td>

                        <td className="px-4 py-4 text-gray-600">
                          {appointment.specialty ||
                            appointment.doctorSpecialty ||
                            "General Physician"}
                        </td>

                        <td className="px-4 py-4 text-gray-600">
                          {appointment.startTime}
                          {appointment.endTime
                            ? ` - ${appointment.endTime}`
                            : ""}
                        </td>

                        <td className="px-4 py-4">
                          <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">
                            {appointment.status}
                          </span>
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* MEDICAL RECORDS */}
        <div className="space-y-6">
          {records.map((record) => (
            <div
              key={record.id}
              className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
            >
              {/* RECORD HEADER */}
              <div className="border-b border-gray-200 bg-gray-50 p-6">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="text-sm text-gray-500">
                      Consultation Date
                    </p>

                    <h2 className="text-2xl font-bold text-gray-900">
                      {record.date}
                    </h2>
                  </div>

                  <div className="text-left md:text-right">
                    <h3 className="font-bold text-gray-900">
                      {record.doctorName}
                    </h3>

                    <p className="text-sm text-blue-600">
                      {record.specialty}
                    </p>

                    <p className="text-sm text-gray-500">
                      {record.hospital}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-6">

                {/* DIAGNOSIS */}
                <div className="mb-6">
                  <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-gray-500">
                    Diagnosis
                  </h3>

                  <div className="rounded-lg bg-blue-50 p-4 font-medium text-gray-900">
                    {record.diagnosis}
                  </div>
                </div>

                {/* SYMPTOMS */}
                <div className="mb-6">
                  <h3 className="mb-3 text-lg font-bold text-gray-900">
                    Symptoms
                  </h3>

                  <div className="flex flex-wrap gap-2">
                    {record.symptoms.map((symptom) => (
                      <span
                        key={symptom}
                        className="rounded-full bg-gray-100 px-4 py-2 text-sm text-gray-700"
                      >
                        {symptom}
                      </span>
                    ))}
                  </div>
                </div>

                {/* VITALS */}
                <div className="mb-6">
                  <h3 className="mb-3 text-lg font-bold text-gray-900">
                    Patient Vitals
                  </h3>

                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                    <div className="rounded-lg bg-gray-50 p-4">
                      <p className="text-xs text-gray-500">
                        Blood Pressure
                      </p>
                      <p className="mt-1 font-bold text-gray-900">
                        {record.vitals.bloodPressure}
                      </p>
                    </div>

                    <div className="rounded-lg bg-gray-50 p-4">
                      <p className="text-xs text-gray-500">
                        Heart Rate
                      </p>
                      <p className="mt-1 font-bold text-gray-900">
                        {record.vitals.heartRate}
                      </p>
                    </div>

                    <div className="rounded-lg bg-gray-50 p-4">
                      <p className="text-xs text-gray-500">
                        Temperature
                      </p>
                      <p className="mt-1 font-bold text-gray-900">
                        {record.vitals.temperature}
                      </p>
                    </div>

                    <div className="rounded-lg bg-gray-50 p-4">
                      <p className="text-xs text-gray-500">
                        Weight
                      </p>
                      <p className="mt-1 font-bold text-gray-900">
                        {record.vitals.weight}
                      </p>
                    </div>

                    <div className="rounded-lg bg-gray-50 p-4">
                      <p className="text-xs text-gray-500">
                        Oxygen
                      </p>
                      <p className="mt-1 font-bold text-gray-900">
                        {record.vitals.oxygen}
                      </p>
                    </div>
                  </div>
                </div>

                {/* TREATMENT */}
                <div className="mb-6">
                  <h3 className="mb-2 text-lg font-bold text-gray-900">
                    Treatment Plan
                  </h3>

                  <div className="rounded-lg border border-gray-200 p-4 text-gray-700">
                    {record.treatment}
                  </div>
                </div>

                {/* MEDICINES */}
                <div className="mb-6">
                  <h3 className="mb-3 text-lg font-bold text-gray-900">
                    Medicines
                  </h3>

                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[650px]">
                      <thead>
                        <tr className="border-b border-gray-200 text-left">
                          <th className="px-4 py-3 text-sm text-gray-500">
                            Medicine
                          </th>
                          <th className="px-4 py-3 text-sm text-gray-500">
                            Dosage
                          </th>
                          <th className="px-4 py-3 text-sm text-gray-500">
                            Frequency
                          </th>
                          <th className="px-4 py-3 text-sm text-gray-500">
                            Duration
                          </th>
                        </tr>
                      </thead>

                      <tbody>
                        {record.medicines.map(
                          (medicine) => (
                            <tr
                              key={medicine.name}
                              className="border-b border-gray-100"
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
                            </tr>
                          )
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* LAB REPORTS */}
                <div className="mb-6">
                  <h3 className="mb-3 text-lg font-bold text-gray-900">
                    Laboratory Reports
                  </h3>

                  {record.labReports.length === 0 ? (
                    <div className="rounded-lg bg-gray-50 p-4 text-sm text-gray-500">
                      No laboratory reports available
                      for this consultation.
                    </div>
                  ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {record.labReports.map(
                        (report) => (
                          <div
                            key={report.test}
                            className="rounded-lg border border-gray-200 p-4"
                          >
                            <p className="text-sm text-gray-500">
                              {report.test}
                            </p>

                            <p className="mt-1 text-lg font-bold text-gray-900">
                              {report.result}
                            </p>

                            <span className="mt-2 inline-block rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                              {report.status}
                            </span>
                          </div>
                        )
                      )}
                    </div>
                  )}
                </div>

                {/* DOCTOR NOTES */}
                <div className="mb-6">
                  <h3 className="mb-2 text-lg font-bold text-gray-900">
                    Doctor's Notes
                  </h3>

                  <div className="rounded-lg bg-yellow-50 p-4 text-gray-700">
                    {record.notes}
                  </div>
                </div>

                {/* FOLLOW UP */}
                <div className="rounded-lg border border-blue-100 bg-blue-50 p-4">
                  <p className="text-sm text-gray-500">
                    Recommended Follow-up
                  </p>

                  <p className="mt-1 font-bold text-blue-700">
                    {record.followUp}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* BOTTOM ACTIONS */}
        <div className="mt-8 flex flex-wrap gap-3">
          <button
            onClick={downloadPDF}
            className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white transition hover:bg-blue-700"
          >
            📄 Download Complete PDF
          </button>

          <Link
            href="/patient/dashboard/appointments"
            className="rounded-lg border border-gray-300 bg-white px-6 py-3 font-medium text-gray-700 transition hover:bg-gray-50"
          >
            View Appointments
          </Link>

          <Link
            href="/patient/dashboard/prescriptions"
            className="rounded-lg border border-gray-300 bg-white px-6 py-3 font-medium text-gray-700 transition hover:bg-gray-50"
          >
            View Prescriptions
          </Link>
        </div>
      </div>
    </div>
  );
}