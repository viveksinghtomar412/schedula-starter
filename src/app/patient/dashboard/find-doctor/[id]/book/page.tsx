
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import jsPDF from "jspdf";

import { useAuth } from "../../../../../../Context/AuthContext";
import { useAppointments } from "../../../../../../Context/AppointmentContext";

interface Doctor {
  id: string;
  name: string;
  specialty: string;
  experience: string;
  fee: number;
}

const doctors: Doctor[] = [
  {
    id: "doctor1@gmail.com",
    name: "Dr. Anjali Sharma",
    specialty: "General Physician",
    experience: "8 Years Experience",
    fee: 500,
  },
  {
    id: "doctor2@gmail.com",
    name: "Dr. Rahul Mehta",
    specialty: "Cardiologist",
    experience: "12 Years Experience",
    fee: 800,
  },
  {
    id: "doctor3@gmail.com",
    name: "Dr. Priya Verma",
    specialty: "Dermatologist",
    experience: "7 Years Experience",
    fee: 600,
  },
];

const timeSlots = [
  "09:00 AM",
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "02:00 PM",
  "03:00 PM",
  "04:00 PM",
  "05:00 PM",
];

const getEndTime = (startTime: string) => {
  const match = startTime.match(
    /^(\d{1,2}):(\d{2})\s?(AM|PM)$/i
  );

  if (!match) {
    return startTime;
  }

  let hour = Number(match[1]);
  const minutes = match[2];
  const period = match[3].toUpperCase();

  if (period === "AM") {
    if (hour === 12) {
      hour = 0;
    }
  } else {
    if (hour !== 12) {
      hour += 12;
    }
  }

  let totalMinutes =
    hour * 60 + Number(minutes);

  totalMinutes += 60;

  const endHour24 =
    Math.floor(totalMinutes / 60) % 24;

  const endMinutes =
    totalMinutes % 60;

  const endPeriod =
    endHour24 >= 12 ? "PM" : "AM";

  let displayHour =
    endHour24 % 12;

  if (displayHour === 0) {
    displayHour = 12;
  }

  return `${String(displayHour).padStart(
    2,
    "0"
  )}:${String(endMinutes).padStart(
    2,
    "0"
  )} ${endPeriod}`;
};

export default function BookAppointmentPage() {
  const params = useParams();

  const {
    currentUser,
    patients,
  } = useAuth();

  const {
    createAppointment,
  } = useAppointments();

  const routeDoctorId =
    typeof params?.id === "string"
      ? params.id
      : Array.isArray(params?.id)
      ? params.id[0]
      : "";

  const [selectedDoctor, setSelectedDoctor] =
    useState("");

  const [date, setDate] =
    useState("");

  const [time, setTime] =
    useState("");

  const [
    consultationType,
    setConsultationType,
  ] = useState<
    "Video Consultation" | "Clinic Visit"
  >("Video Consultation");

  const [reason, setReason] =
    useState("");

  const [bookingSuccess, setBookingSuccess] =
    useState(false);

  const [bookingId, setBookingId] =
    useState("");

  const [latestAppointment, setLatestAppointment] =
    useState<any>(null);

  const [showPdfPopup, setShowPdfPopup] =
    useState(false);

  /*
   * PATIENT INFORMATION
   *
   * Ye values registration se automatically
   * AuthContext se aayengi.
   */
  const [patientName, setPatientName] =
    useState("Patient");

  const [patientId, setPatientId] =
    useState("patient-1");

  const [patientAge, setPatientAge] =
    useState<number | string>("");

  const [patientGender, setPatientGender] =
    useState("");

  const [patientPhone, setPatientPhone] =
    useState("");

  const [patientEmail, setPatientEmail] =
    useState("");

  const [patientBloodGroup, setPatientBloodGroup] =
    useState("");

  /*
   * ==========================================
   * LOAD REGISTERED PATIENT AUTOMATICALLY
   * ==========================================
   */
  useEffect(() => {
    if (!currentUser) {
      return;
    }

    /*
     * First try current logged-in user.
     */
    const loggedInUser: any =
      currentUser;

    /*
     * Then find complete patient record
     * from AuthContext patients array.
     */
    const registeredPatient: any =
      patients?.find(
        (patient: any) =>
          patient.id ===
          currentUser.id
      ) || loggedInUser;

    setPatientId(
      registeredPatient.id ||
        currentUser.id ||
        "patient-1"
    );

    setPatientName(
      registeredPatient.name ||
        registeredPatient.fullName ||
        currentUser.name ||
        "Patient"
    );

    setPatientAge(
      registeredPatient.age ??
        registeredPatient.patientAge ??
        ""
    );

    setPatientGender(
      registeredPatient.gender ??
        registeredPatient.patientGender ??
        ""
    );

    setPatientPhone(
      registeredPatient.phone ??
        registeredPatient.mobile ??
        registeredPatient.phoneNumber ??
        ""
    );

    setPatientEmail(
      registeredPatient.email ||
        currentUser.email ||
        ""
    );

    setPatientBloodGroup(
      registeredPatient.bloodGroup ??
        registeredPatient.patientBloodGroup ??
        ""
    );
  }, [currentUser, patients]);

  /*
   * ==========================================
   * LOAD DOCTOR FROM URL
   * ==========================================
   */
  useEffect(() => {
    if (!routeDoctorId) {
      return;
    }

    const decodedDoctorId =
      decodeURIComponent(routeDoctorId)
        .trim()
        .toLowerCase();

    const matchedDoctor =
      doctors.find(
        (doctor) =>
          doctor.id.toLowerCase() ===
          decodedDoctorId
      );

    if (matchedDoctor) {
      setSelectedDoctor(
        matchedDoctor.id
      );
    }
  }, [routeDoctorId]);

  const doctor = doctors.find(
    (item) =>
      item.id === selectedDoctor
  );

  /*
   * ==========================================
   * DOWNLOAD APPOINTMENT PDF
   * ==========================================
   */
  const downloadAppointmentPDF = () => {
    if (!latestAppointment || !doctor) {
      return;
    }

    const pdf =
      new jsPDF();

    const pageWidth =
      pdf.internal.pageSize.getWidth();

    /*
     * HEADER
     */
    pdf.setFontSize(22);
    pdf.setFont("helvetica", "bold");

    pdf.text(
      "MediCare",
      pageWidth / 2,
      20,
      {
        align: "center",
      }
    );

    pdf.setFontSize(10);
    pdf.setFont(
      "helvetica",
      "normal"
    );

    pdf.text(
      "Patient Appointment Confirmation",
      pageWidth / 2,
      28,
      {
        align: "center",
      }
    );

    /*
     * LINE
     */
    pdf.line(
      15,
      34,
      pageWidth - 15,
      34
    );

    /*
     * APPOINTMENT STATUS
     */
    pdf.setFontSize(15);
    pdf.setFont(
      "helvetica",
      "bold"
    );

    pdf.text(
      "Appointment Details",
      15,
      45
    );

    pdf.setFontSize(11);
    pdf.setFont(
      "helvetica",
      "normal"
    );

    let y = 55;

    const addRow = (
      label: string,
      value: string
    ) => {
      pdf.setFont(
        "helvetica",
        "bold"
      );

      pdf.text(
        `${label}:`,
        18,
        y
      );

      pdf.setFont(
        "helvetica",
        "normal"
      );

      pdf.text(
        value || "Not Provided",
        65,
        y
      );

      y += 8;
    };

    addRow(
      "Appointment ID",
      latestAppointment.id
    );

    addRow(
      "Status",
      latestAppointment.status
        ?.toUpperCase() || "PENDING"
    );

    addRow(
      "Appointment Date",
      latestAppointment.date
    );

    addRow(
      "Start Time",
      latestAppointment.startTime
    );

    addRow(
      "End Time",
      latestAppointment.endTime ||
        getEndTime(
          latestAppointment.startTime
        )
    );

    addRow(
      "Consultation",
      latestAppointment.consultationType
    );

    /*
     * DOCTOR DETAILS
     */
    y += 5;

    pdf.setFontSize(15);
    pdf.setFont(
      "helvetica",
      "bold"
    );

    pdf.text(
      "Doctor Details",
      15,
      y
    );

    y += 10;

    pdf.setFontSize(11);

    addRow(
      "Doctor Name",
      doctor.name
    );

    addRow(
      "Specialty",
      doctor.specialty
    );

    addRow(
      "Doctor ID",
      doctor.id
    );

    addRow(
      "Experience",
      doctor.experience
    );

    /*
     * PATIENT DETAILS
     */
    y += 5;

    pdf.setFontSize(15);
    pdf.setFont(
      "helvetica",
      "bold"
    );

    pdf.text(
      "Patient Details",
      15,
      y
    );

    y += 10;

    pdf.setFontSize(11);

    addRow(
      "Patient Name",
      patientName
    );

    addRow(
      "Patient ID",
      patientId
    );

    addRow(
      "Age",
      String(patientAge || "Not Provided")
    );

    addRow(
      "Gender",
      patientGender || "Not Provided"
    );

    addRow(
      "Phone",
      patientPhone || "Not Provided"
    );

    addRow(
      "Email",
      patientEmail || "Not Provided"
    );

    addRow(
      "Blood Group",
      patientBloodGroup || "Not Provided"
    );

    /*
     * PAYMENT DETAILS
     */
    y += 5;

    pdf.setFontSize(15);
    pdf.setFont(
      "helvetica",
      "bold"
    );

    pdf.text(
      "Payment Details",
      15,
      y
    );

    y += 10;

    pdf.setFontSize(11);

    addRow(
      "Consultation Fee",
      `Rs. ${doctor.fee}`
    );

    addRow(
      "Booking Fee",
      "Rs. 0"
    );

    addRow(
      "Total Amount",
      `Rs. ${doctor.fee}`
    );

    /*
     * REASON
     */
    y += 5;

    pdf.setFontSize(15);
    pdf.setFont(
      "helvetica",
      "bold"
    );

    pdf.text(
      "Reason for Visit",
      15,
      y
    );

    y += 9;

    pdf.setFontSize(10);
    pdf.setFont(
      "helvetica",
      "normal"
    );

    const reasonText =
      latestAppointment.reason ||
      "Not provided";

    const wrappedReason =
      pdf.splitTextToSize(
        reasonText,
        pageWidth - 30
      );

    pdf.text(
      wrappedReason,
      18,
      y
    );

    y +=
      wrappedReason.length * 5 +
      10;

    /*
     * BOOKING INFORMATION
     */
    pdf.setFontSize(15);
    pdf.setFont(
      "helvetica",
      "bold"
    );

    pdf.text(
      "Booking Information",
      15,
      y
    );

    y += 10;

    pdf.setFontSize(10);
    pdf.setFont(
      "helvetica",
      "normal"
    );

    addRow(
      "Booked On",
      latestAppointment.createdAt
        ? new Date(
            latestAppointment.createdAt
          ).toLocaleString()
        : new Date().toLocaleString()
    );

    /*
     * FOOTER
     */
    const footerY =
      pdf.internal.pageSize.getHeight() -
      20;

    pdf.line(
      15,
      footerY - 7,
      pageWidth - 15,
      footerY - 7
    );

    pdf.setFontSize(9);

    pdf.text(
      "This is a computer-generated appointment document.",
      pageWidth / 2,
      footerY,
      {
        align: "center",
      }
    );

    /*
     * DOWNLOAD
     */
    pdf.save(
      `MediCare-Appointment-${latestAppointment.id}.pdf`
    );
  };

  /*
   * ==========================================
   * BOOK APPOINTMENT
   * ==========================================
   */
  const handleBooking = (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    if (
      !doctor ||
      !date ||
      !time
    ) {
      alert(
        "Please select doctor, date and time."
      );
      return;
    }

    const startTime =
      time;

    const endTime =
      getEndTime(time);

    try {
      /*
       * CREATE APPOINTMENT
       */
      const newAppointment =
        createAppointment({
          patientId,

          patientName,

          patientAge,

          patientGender,

          patientPhone,

          patientEmail,

          patientBloodGroup,

          doctorId:
            doctor.id.toLowerCase(),

          doctorName:
            doctor.name,

          specialty:
            doctor.specialty,

          doctorSpecialty:
            doctor.specialty,

          date,

          startTime,

          endTime,

          consultationType,

          reason:
            reason.trim() ||
            undefined,

          notes:
            `Patient booked appointment. Consultation Type: ${consultationType}`,

          fee:
            doctor.fee,

          consultationFee:
            doctor.fee,

          status:
            "pending",
        });

      /*
       * SAVE APPOINTMENT
       */
      setBookingId(
        newAppointment.id
      );

      setLatestAppointment(
        newAppointment
      );

      /*
       * BACKWARD COMPATIBILITY
       */
      localStorage.setItem(
        "latestAppointment",
        JSON.stringify(
          newAppointment
        )
      );

      /*
       * BOOKING EVENT
       */
      localStorage.setItem(
        "medicare_last_booking",
        JSON.stringify({
          appointmentId:
            newAppointment.id,

          patientId,

          doctorId:
            doctor.id.toLowerCase(),

          createdAt:
            newAppointment.createdAt,
        })
      );

      /*
       * SUCCESS
       */
      setBookingSuccess(
        true
      );

      /*
       * PDF POPUP
       */
      setShowPdfPopup(
        true
      );
    } catch (error) {
      console.error(
        "Booking error:",
        error
      );

      alert(
        "Unable to book appointment. Please try again."
      );
    }
  };

  /*
   * ==========================================
   * SUCCESS SCREEN
   * ==========================================
   */
  if (bookingSuccess) {
    return (
      <div className="min-h-screen bg-slate-50">

        <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 md:px-10">
          <Link
            href="/patient/dashboard"
            className="flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 font-bold text-white">
              S
            </div>

            <div>
              <h1 className="font-bold text-slate-900">
                Schedule
              </h1>

              <p className="text-xs text-slate-500">
                Patient Portal
              </p>
            </div>
          </Link>
        </header>

        <main className="flex min-h-[calc(100vh-80px)] items-center justify-center p-5">

          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">

            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-4xl">
              ✓
            </div>

            <h2 className="mt-5 text-2xl font-bold text-slate-900">
              Appointment Request Submitted
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Your appointment request has been
              sent to the doctor. You will
              receive an update once the doctor
              confirms or modifies the appointment.
            </p>

            {/* APPOINTMENT DETAILS */}
            <div className="mt-6 rounded-xl bg-slate-50 p-5 text-left">

              <div className="flex justify-between border-b border-slate-200 pb-3">
                <span className="text-sm text-slate-500">
                  Appointment ID
                </span>

                <span className="text-sm font-bold text-blue-600">
                  {bookingId}
                </span>
              </div>

              <div className="mt-3 flex justify-between">
                <span className="text-sm text-slate-500">
                  Patient
                </span>

                <span className="text-sm font-semibold text-slate-900">
                  {patientName}
                </span>
              </div>

              <div className="mt-3 flex justify-between">
                <span className="text-sm text-slate-500">
                  Doctor
                </span>

                <span className="text-sm font-semibold text-slate-900">
                  {doctor?.name}
                </span>
              </div>

              <div className="mt-3 flex justify-between">
                <span className="text-sm text-slate-500">
                  Date
                </span>

                <span className="text-sm font-semibold text-slate-900">
                  {date}
                </span>
              </div>

              <div className="mt-3 flex justify-between">
                <span className="text-sm text-slate-500">
                  Time
                </span>

                <span className="text-sm font-semibold text-slate-900">
                  {time}
                </span>
              </div>

              <div className="mt-3 flex justify-between">
                <span className="text-sm text-slate-500">
                  Consultation
                </span>

                <span className="text-sm font-semibold text-slate-900">
                  {consultationType}
                </span>
              </div>

              <div className="mt-3 flex justify-between">
                <span className="text-sm text-slate-500">
                  Status
                </span>

                <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-bold text-yellow-700">
                  PENDING
                </span>
              </div>

              <div className="mt-3 flex justify-between">
                <span className="text-sm text-slate-500">
                  Fee
                </span>

                <span className="text-sm font-bold text-slate-900">
                  ₹{doctor?.fee}
                </span>
              </div>
            </div>

            {/* PDF BUTTON */}
            <button
              type="button"
              onClick={() =>
                setShowPdfPopup(true)
              }
              className="mt-6 w-full rounded-lg bg-green-600 px-5 py-3 font-bold text-white hover:bg-green-700"
            >
              📄 Download Appointment PDF
            </button>

            <div className="mt-3 flex flex-col gap-3 sm:flex-row">

              <Link
                href="/patient/dashboard"
                className="flex-1 rounded-lg bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700"
              >
                Go to Dashboard
              </Link>

              <Link
                href="/patient/dashboard/appointments"
                className="flex-1 rounded-lg border border-slate-300 px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50"
              >
                View Appointments
              </Link>

            </div>
          </div>
        </main>

        {/* ==================================
            PDF POPUP
        ================================== */}
        {showPdfPopup && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-5">

            <div className="w-full max-w-md rounded-2xl bg-white p-7 shadow-2xl">

              <div className="text-center">

                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl">
                  📄
                </div>

                <h3 className="mt-4 text-xl font-bold text-slate-900">
                  Appointment PDF Ready
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Your appointment document is ready.
                  Download it and keep it for your records.
                </p>

              </div>

              <div className="mt-5 rounded-xl bg-slate-50 p-4">

                <div className="flex justify-between">
                  <span className="text-sm text-slate-500">
                    Patient
                  </span>

                  <span className="text-sm font-bold text-slate-900">
                    {patientName}
                  </span>
                </div>

                <div className="mt-3 flex justify-between">
                  <span className="text-sm text-slate-500">
                    Doctor
                  </span>

                  <span className="text-sm font-bold text-slate-900">
                    {doctor?.name}
                  </span>
                </div>

                <div className="mt-3 flex justify-between">
                  <span className="text-sm text-slate-500">
                    Appointment
                  </span>

                  <span className="text-sm font-bold text-blue-600">
                    {bookingId}
                  </span>
                </div>

                <div className="mt-3 flex justify-between">
                  <span className="text-sm text-slate-500">
                    Status
                  </span>

                  <span className="text-xs font-bold text-yellow-600">
                    PENDING
                  </span>
                </div>

              </div>

              <div className="mt-6 flex flex-col gap-3">

                <button
                  type="button"
                  onClick={() => {
                    downloadAppointmentPDF();
                    setShowPdfPopup(false);
                  }}
                  className="w-full rounded-lg bg-blue-600 px-5 py-3 font-bold text-white hover:bg-blue-700"
                >
                  ⬇ Download PDF
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setShowPdfPopup(false)
                  }
                  className="w-full rounded-lg border border-slate-300 px-5 py-3 font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Close
                </button>

              </div>

            </div>
          </div>
        )}

      </div>
    );
  }

  /*
   * ==========================================
   * BOOKING PAGE
   * ==========================================
   */
  return (
    <div className="min-h-screen bg-slate-50">

      <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 md:px-10">

        <Link
          href="/patient/dashboard"
          className="flex items-center gap-3"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 font-bold text-white">
            S
          </div>

          <div>
            <h1 className="font-bold text-slate-900">
              Schedule
            </h1>

            <p className="text-xs text-slate-500">
              Patient Portal
            </p>
          </div>
        </Link>

        <Link
          href="/patient/dashboard"
          className="text-sm font-semibold text-blue-600 hover:text-blue-700"
        >
          ← Dashboard
        </Link>

      </header>

      <main className="mx-auto max-w-6xl p-5 md:p-8">

        <div className="mb-8">

          <p className="text-sm font-semibold text-blue-600">
            APPOINTMENT BOOKING
          </p>

          <h2 className="mt-1 text-2xl font-bold text-slate-900 md:text-3xl">
            Book an Appointment
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Select your doctor, preferred date and
            consultation method.
          </p>

        </div>

        <form
          onSubmit={handleBooking}
          className="grid grid-cols-1 gap-6 lg:grid-cols-3"
        >

          <div className="space-y-6 lg:col-span-2">

            {/* DOCTOR */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

              <div className="mb-5">

                <h3 className="text-lg font-bold text-slate-900">
                  1. Select Doctor
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Choose a doctor for your consultation.
                </p>

              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

                {doctors.map(
                  (item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        setSelectedDoctor(
                          item.id
                        )
                      }
                      className={`rounded-xl border p-4 text-left transition ${
                        selectedDoctor ===
                        item.id
                          ? "border-blue-500 bg-blue-50 ring-2 ring-blue-100"
                          : "border-slate-200 hover:border-blue-300 hover:bg-slate-50"
                      }`}
                    >

                      <div className="flex items-start gap-4">

                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xl">
                          👨‍⚕️
                        </div>

                        <div className="min-w-0 flex-1">

                          <div className="flex items-start justify-between gap-2">

                            <div>

                              <h4 className="font-bold text-slate-900">
                                {item.name}
                              </h4>

                              <p className="mt-1 text-sm text-blue-600">
                                {item.specialty}
                              </p>

                            </div>

                            {selectedDoctor ===
                              item.id && (
                              <span className="text-lg text-blue-600">
                                ✓
                              </span>
                            )}

                          </div>

                          <p className="mt-2 text-xs text-slate-500">
                            {item.experience}
                          </p>

                          <p className="mt-2 text-sm font-bold text-slate-800">
                            ₹{item.fee}

                            <span className="font-normal text-slate-400">
                              {" "}
                              consultation
                            </span>
                          </p>

                        </div>

                      </div>

                    </button>
                  )
                )}

              </div>

            </section>

            {/* DATE & TIME */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

              <div className="mb-5">

                <h3 className="text-lg font-bold text-slate-900">
                  2. Select Date & Time
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Choose your preferred appointment slot.
                </p>

              </div>

              <div>

                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Appointment Date
                </label>

                <input
                  type="date"
                  required
                  value={date}
                  min={
                    new Date()
                      .toISOString()
                      .split("T")[0]
                  }
                  onChange={(e) =>
                    setDate(
                      e.target.value
                    )
                  }
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

              </div>

              <div className="mt-6">

                <label className="mb-3 block text-sm font-semibold text-slate-700">
                  Available Time
                </label>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">

                  {timeSlots.map(
                    (slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() =>
                          setTime(slot)
                        }
                        className={`rounded-lg border px-3 py-3 text-sm font-semibold transition ${
                          time === slot
                            ? "border-blue-600 bg-blue-600 text-white"
                            : "border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50"
                        }`}
                      >
                        {slot}
                      </button>
                    )
                  )}

                </div>

              </div>

            </section>

            {/* CONSULTATION */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

              <div className="mb-5">

                <h3 className="text-lg font-bold text-slate-900">
                  3. Consultation Type
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Select how you want to consult with the
                  doctor.
                </p>

              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                <button
                  type="button"
                  onClick={() =>
                    setConsultationType(
                      "Video Consultation"
                    )
                  }
                  className={`rounded-xl border p-5 text-left ${
                    consultationType ===
                    "Video Consultation"
                      ? "border-blue-500 bg-blue-50"
                      : "border-slate-200"
                  }`}
                >

                  <div className="text-3xl">
                    📹
                  </div>

                  <h4 className="mt-3 font-bold text-slate-900">
                    Video Consultation
                  </h4>

                  <p className="mt-1 text-xs text-slate-500">
                    Consult online through video call.
                  </p>

                  {consultationType ===
                    "Video Consultation" && (
                    <p className="mt-3 text-xs font-bold text-blue-600">
                      ✓ Selected
                    </p>
                  )}

                </button>

                <button
                  type="button"
                  onClick={() =>
                    setConsultationType(
                      "Clinic Visit"
                    )
                  }
                  className={`rounded-xl border p-5 text-left ${
                    consultationType ===
                    "Clinic Visit"
                      ? "border-blue-500 bg-blue-50"
                      : "border-slate-200"
                  }`}
                >

                  <div className="text-3xl">
                    📍
                  </div>

                  <h4 className="mt-3 font-bold text-slate-900">
                    Clinic Visit
                  </h4>

                  <p className="mt-1 text-xs text-slate-500">
                    Visit the doctor at the clinic.
                  </p>

                  {consultationType ===
                    "Clinic Visit" && (
                    <p className="mt-3 text-xs font-bold text-blue-600">
                      ✓ Selected
                    </p>
                  )}

                </button>

              </div>

            </section>

            {/* REASON */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

              <h3 className="text-lg font-bold text-slate-900">
                4. Reason for Visit
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Briefly describe your concern.
              </p>

              <textarea
                value={reason}
                onChange={(e) =>
                  setReason(
                    e.target.value
                  )
                }
                rows={4}
                placeholder="Example: Fever, headache, regular check-up..."
                className="mt-4 w-full resize-none rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

            </section>

          </div>

          {/* SUMMARY */}
          <aside className="lg:col-span-1">

            <div className="sticky top-28 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

              <h3 className="text-lg font-bold text-slate-900">
                Appointment Summary
              </h3>

              <div className="my-5 border-t border-slate-200" />

              {doctor ? (
                <div className="space-y-4">

                  <div>

                    <p className="text-xs text-slate-500">
                      Patient
                    </p>

                    <p className="mt-1 font-bold text-slate-900">
                      {patientName}
                    </p>

                    <p className="text-xs text-slate-500">
                      {patientEmail}
                    </p>

                  </div>

                  <div>

                    <p className="text-xs text-slate-500">
                      Doctor
                    </p>

                    <p className="mt-1 font-bold text-slate-900">
                      {doctor.name}
                    </p>

                    <p className="text-sm text-blue-600">
                      {doctor.specialty}
                    </p>

                  </div>

                  <div>

                    <p className="text-xs text-slate-500">
                      Doctor ID
                    </p>

                    <p className="mt-1 break-all text-xs font-semibold text-slate-700">
                      {doctor.id}
                    </p>

                  </div>

                  <div>

                    <p className="text-xs text-slate-500">
                      Date
                    </p>

                    <p className="mt-1 font-semibold text-slate-900">
                      {date ||
                        "Not selected"}
                    </p>

                  </div>

                  <div>

                    <p className="text-xs text-slate-500">
                      Time
                    </p>

                    <p className="mt-1 font-semibold text-slate-900">
                      {time ||
                        "Not selected"}
                    </p>

                  </div>

                  <div>

                    <p className="text-xs text-slate-500">
                      Consultation
                    </p>

                    <p className="mt-1 font-semibold text-slate-900">
                      {consultationType}
                    </p>

                  </div>

                  <div className="border-t border-slate-200 pt-4">

                    <div className="flex justify-between">

                      <span className="text-sm text-slate-500">
                        Consultation Fee
                      </span>

                      <span className="font-bold text-slate-900">
                        ₹{doctor.fee}
                      </span>

                    </div>

                    <div className="mt-3 flex justify-between">

                      <span className="text-sm text-slate-500">
                        Booking Fee
                      </span>

                      <span className="font-bold text-slate-900">
                        ₹0
                      </span>

                    </div>

                    <div className="mt-4 flex justify-between border-t border-slate-200 pt-4">

                      <span className="font-bold text-slate-900">
                        Total
                      </span>

                      <span className="text-xl font-bold text-blue-600">
                        ₹{doctor.fee}
                      </span>

                    </div>

                  </div>

                </div>
              ) : (

                <div className="py-8 text-center">

                  <div className="text-4xl">
                    👨‍⚕️
                  </div>

                  <p className="mt-3 text-sm font-semibold text-slate-700">
                    Select a doctor
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Your appointment summary will appear
                    here.
                  </p>

                </div>

              )}

              <button
                type="submit"
                disabled={
                  !doctor ||
                  !date ||
                  !time
                }
                className="mt-6 w-full rounded-lg bg-blue-600 px-5 py-3 font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                Confirm & Book Appointment
              </button>

              <p className="mt-3 text-center text-xs leading-5 text-slate-400">
                The appointment will remain
                pending until the doctor confirms it.
              </p>

            </div>

          </aside>

        </form>

      </main>

    </div>
  );
}
