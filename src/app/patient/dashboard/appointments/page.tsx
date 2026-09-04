"use client";

import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  Download,
  Eye,
  FileText,
  MessageSquare,
  RefreshCw,
  Stethoscope,
  X,
  XCircle,
} from "lucide-react";

import { useMemo, useState } from "react";
import Link from "next/link";

import { useAuth } from "../../../../Context/AuthContext";
import {
  Appointment,
  AppointmentStatus,
  Prescription,
  useAppointments,
} from "../../../../Context/AppointmentContext";

type FilterType =
  | "all"
  | "upcoming"
  | "completed"
  | "cancelled"
  | "pending"
  | "confirmed";

type ReviewData = {
  rating: number;
  comment: string;
};

function normalizeId(value: unknown) {
  return String(value ?? "")
    .trim()
    .toLowerCase();
}

function formatDate(date?: string) {
  if (!date) return "—";

  const parsedDate = new Date(`${date}T12:00:00`);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatTime(time?: string) {
  if (!time) return "—";

  // Already formatted time
  if (time.includes("AM") || time.includes("PM")) {
    return time;
  }

  const [hours, minutes] = time.split(":");
  const hour = Number(hours);

  if (Number.isNaN(hour)) {
    return time;
  }

  const suffix = hour >= 12 ? "PM" : "AM";
  const formattedHour = hour % 12 || 12;

  return `${formattedHour}:${minutes || "00"} ${suffix}`;
}

function getDoctorName(appointment: Appointment) {
  const app = appointment as Record<string, any>;

  return (
    appointment.doctorName ||
    app.doctor?.name ||
    app.doctor ||
    "Doctor"
  );
}

function getSpecialty(appointment: Appointment) {
  const app = appointment as Record<string, any>;

  return (
    app.specialty ||
    app.doctorSpecialty ||
    app.doctor?.specialty ||
    "Medical Specialist"
  );
}

function getFee(appointment: Appointment) {
  const app = appointment as Record<string, any>;

  const fee = app.fee ?? app.consultationFee;

  if (fee === undefined || fee === null || fee === "") {
    return "—";
  }

  return `₹${fee}`;
}

function getStatusClass(status: string) {
  switch (status.toLowerCase()) {
    case "confirmed":
      return "bg-green-100 text-green-700";

    case "pending":
      return "bg-yellow-100 text-yellow-700";

    case "completed":
      return "bg-blue-100 text-blue-700";

    case "cancelled":
    case "rejected":
      return "bg-red-100 text-red-700";

    default:
      return "bg-gray-100 text-gray-700";
  }
}

function getStatusLabel(status: string) {
  switch (status.toLowerCase()) {
    case "confirmed":
      return "Confirmed";

    case "pending":
      return "Pending";

    case "completed":
      return "Completed";

    case "cancelled":
      return "Cancelled";

    case "rejected":
      return "Rejected";

    default:
      return status || "Unknown";
  }
}

function isUpcomingAppointment(appointment: Appointment) {
  const status = String(appointment.status).toLowerCase();

  if (
    status === "cancelled" ||
    status === "rejected" ||
    status === "completed"
  ) {
    return false;
  }

  if (!appointment.date) {
    return false;
  }

  let appointmentTime = appointment.startTime || "00:00";

  if (appointmentTime.includes("AM") || appointmentTime.includes("PM")) {
    const match = appointmentTime.match(
      /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i
    );

    if (match) {
      let hour = Number(match[1]);
      const minute = Number(match[2]);
      const period = match[3].toUpperCase();

      if (period === "PM" && hour !== 12) hour += 12;
      if (period === "AM" && hour === 12) hour = 0;

      appointmentTime = `${String(hour).padStart(2, "0")}:${String(
        minute
      ).padStart(2, "0")}`;
    }
  }

  const appointmentDate = new Date(
    `${appointment.date}T${appointmentTime}`
  );

  if (Number.isNaN(appointmentDate.getTime())) {
    return false;
  }

  return appointmentDate >= new Date();
}

function getInitials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "DR"
  );
}

export default function AppointmentsPage() {
  const { currentUser } = useAuth();

  const {
    appointments,
    updateAppointmentStatus,
  } = useAppointments();

  const [activeFilter, setActiveFilter] =
    useState<FilterType>("all");

  const [selectedAppointment, setSelectedAppointment] =
    useState<Appointment | null>(null);

  const [selectedPrescription, setSelectedPrescription] =
    useState<Prescription | null>(null);

  const [isReviewOpen, setIsReviewOpen] = useState(false);

  const [reviewAppointment, setReviewAppointment] =
    useState<Appointment | null>(null);

  const [rating, setRating] = useState(5);

  const [reviewComment, setReviewComment] = useState("");

  const patientId = normalizeId(
    currentUser?.id ||
      (currentUser as Record<string, any> | null)?.userId ||
      "patient_001"
  );

  const patientAppointments = useMemo(() => {
    return appointments
      .filter(
        (appointment) =>
          normalizeId(appointment.patientId) === patientId
      )
      .sort((a, b) => {
        const dateA = `${a.date || ""} ${a.startTime || ""}`;
        const dateB = `${b.date || ""} ${b.startTime || ""}`;

        return dateB.localeCompare(dateA);
      });
  }, [appointments, patientId]);

  const upcomingAppointments = useMemo(() => {
    return patientAppointments.filter(
      isUpcomingAppointment
    );
  }, [patientAppointments]);

  const completedAppointments = useMemo(() => {
    return patientAppointments.filter(
      (appointment) =>
        String(appointment.status).toLowerCase() ===
        "completed"
    );
  }, [patientAppointments]);

  const cancelledAppointments = useMemo(() => {
    return patientAppointments.filter((appointment) => {
      const status = String(
        appointment.status
      ).toLowerCase();

      return (
        status === "cancelled" ||
        status === "rejected"
      );
    });
  }, [patientAppointments]);

  const filteredAppointments = useMemo(() => {
    return patientAppointments.filter((appointment) => {
      const status = String(
        appointment.status
      ).toLowerCase();

      if (activeFilter === "all") {
        return true;
      }

      if (activeFilter === "upcoming") {
        return isUpcomingAppointment(appointment);
      }

      if (activeFilter === "completed") {
        return status === "completed";
      }

      if (activeFilter === "cancelled") {
        return (
          status === "cancelled" ||
          status === "rejected"
        );
      }

      if (activeFilter === "pending") {
        return status === "pending";
      }

      if (activeFilter === "confirmed") {
        return status === "confirmed";
      }

      return true;
    });
  }, [patientAppointments, activeFilter]);

  const handleCancel = (appointmentId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this appointment?"
    );

    if (!confirmed) return;

    updateAppointmentStatus(
      appointmentId,
      "cancelled"
    );
  };

  const openPrescription = (appointment: Appointment) => {
    if (!appointment.prescription) {
      window.alert(
        "No prescription is available for this appointment yet."
      );
      return;
    }

    setSelectedPrescription(
      appointment.prescription
    );
  };

  const downloadPrescription = async (
    appointment: Appointment
  ) => {
    const prescription =
      appointment.prescription;

    if (!prescription) {
      window.alert(
        "No prescription is available for this appointment."
      );
      return;
    }

    try {
      const jsPDFModule = await import("jspdf");
      const jsPDF = jsPDFModule.default;

      const pdf = new jsPDF();

      const doctorName = getDoctorName(
        appointment
      );

      pdf.setFontSize(20);
      pdf.text("MediCare", 20, 20);

      pdf.setFontSize(14);
      pdf.text(
        "Medical Prescription",
        20,
        30
      );

      pdf.setFontSize(10);
      pdf.text(
        `Appointment ID: ${appointment.id}`,
        20,
        42
      );

      pdf.text(
        `Date: ${formatDate(appointment.date)}`,
        20,
        49
      );

      pdf.text(
        `Doctor: ${doctorName}`,
        20,
        56
      );

      pdf.text(
        `Specialty: ${getSpecialty(
          appointment
        )}`,
        20,
        63
      );

      pdf.line(20, 70, 190, 70);

      let y = 82;

      pdf.setFontSize(12);
      pdf.text("Diagnosis", 20, y);

      y += 7;

      pdf.setFontSize(10);
      pdf.text(
        prescription.diagnosis ||
          "Not specified",
        20,
        y
      );

      y += 12;

      if (prescription.symptoms) {
        pdf.setFontSize(12);
        pdf.text("Symptoms", 20, y);

        y += 7;

        pdf.setFontSize(10);
        pdf.text(
          prescription.symptoms,
          20,
          y,
          {
            maxWidth: 165,
          }
        );

        y += 12;
      }

      if (
        prescription.medicines &&
        prescription.medicines.length > 0
      ) {
        pdf.setFontSize(12);
        pdf.text("Medicines", 20, y);

        y += 8;

        prescription.medicines.forEach(
          (medicine, index) => {
            pdf.setFontSize(10);

            pdf.text(
              `${index + 1}. ${medicine.name}`,
              22,
              y
            );

            y += 6;

            pdf.text(
              `Dosage: ${medicine.dosage}`,
              28,
              y
            );

            y += 6;

            pdf.text(
              `Frequency: ${medicine.frequency}`,
              28,
              y
            );

            y += 6;

            pdf.text(
              `Duration: ${medicine.duration}`,
              28,
              y
            );

            y += 6;

            pdf.text(
              `Instructions: ${medicine.instructions}`,
              28,
              y,
              {
                maxWidth: 155,
              }
            );

            y += 10;

            if (y > 270) {
              pdf.addPage();
              y = 20;
            }
          }
        );
      }

      if (prescription.advice) {
        pdf.setFontSize(12);
        pdf.text("Doctor's Advice", 20, y);

        y += 7;

        pdf.setFontSize(10);
        pdf.text(
          prescription.advice,
          20,
          y,
          {
            maxWidth: 165,
          }
        );

        y += 12;
      }

      if (prescription.followUp) {
        pdf.setFontSize(12);
        pdf.text("Follow-up", 20, y);

        y += 7;

        pdf.setFontSize(10);
        pdf.text(
          prescription.followUp,
          20,
          y
        );
      }

      pdf.save(
        `MediCare-Prescription-${appointment.id}.pdf`
      );
    } catch (error) {
      console.error(
        "Prescription PDF error:",
        error
      );

      window.print();
    }
  };

  const openReview = (appointment: Appointment) => {
    setReviewAppointment(appointment);
    setRating(5);
    setReviewComment("");
    setIsReviewOpen(true);
  };

  const submitReview = () => {
    if (!reviewAppointment) return;

    const key = `medicare_review_${reviewAppointment.id}`;

    const review: ReviewData = {
      rating,
      comment: reviewComment.trim(),
    };

    localStorage.setItem(
      key,
      JSON.stringify(review)
    );

    setIsReviewOpen(false);
    setReviewAppointment(null);

    window.alert(
      "Thank you! Your review has been submitted."
    );
  };

  const handleRebook = (
    appointment: Appointment
  ) => {
    const doctorId = appointment.doctorId;

    if (!doctorId) {
      window.alert(
        "Doctor information is not available for rebooking."
      );
      return;
    }

    window.location.href = `/patient/dashboard/book/${doctorId}`;
  };

  const filters: {
    key: FilterType;
    label: string;
    count: number;
  }[] = [
    {
      key: "all",
      label: "All",
      count: patientAppointments.length,
    },
    {
      key: "upcoming",
      label: "Upcoming",
      count: upcomingAppointments.length,
    },
    {
      key: "pending",
      label: "Pending",
      count: patientAppointments.filter(
        (item) =>
          String(item.status).toLowerCase() ===
          "pending"
      ).length,
    },
    {
      key: "confirmed",
      label: "Confirmed",
      count: patientAppointments.filter(
        (item) =>
          String(item.status).toLowerCase() ===
          "confirmed"
      ).length,
    },
    {
      key: "completed",
      label: "Completed",
      count: completedAppointments.length,
    },
    {
      key: "cancelled",
      label: "Cancelled",
      count: cancelledAppointments.length,
    },
  ];

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="mx-auto max-w-7xl rounded-xl border border-gray-200 bg-white p-10 text-center shadow-sm">
          <p className="text-sm text-gray-500">
            Loading appointments...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        {/* HEADER */}
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-semibold text-blue-600">
              PATIENT PORTAL
            </p>

            <h1 className="mt-1 text-2xl font-bold text-gray-900">
              My Appointments
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              View and manage all your appointments,
              prescriptions and reviews.
            </p>
          </div>

          <Link
            href="/patient/dashboard/find-doctor"
            className="inline-flex w-fit items-center justify-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            + Book Appointment
          </Link>
        </div>

        {/* STATISTICS */}
        <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">
                Total
              </p>

              <CalendarDays
                size={18}
                className="text-blue-500"
              />
            </div>

            <p className="mt-2 text-2xl font-bold text-gray-900">
              {patientAppointments.length}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">
                Upcoming
              </p>

              <Clock3
                size={18}
                className="text-blue-500"
              />
            </div>

            <p className="mt-2 text-2xl font-bold text-blue-600">
              {upcomingAppointments.length}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">
                Completed
              </p>

              <CheckCircle2
                size={18}
                className="text-green-500"
              />
            </div>

            <p className="mt-2 text-2xl font-bold text-green-600">
              {completedAppointments.length}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">
                Cancelled
              </p>

              <XCircle
                size={18}
                className="text-red-500"
              />
            </div>

            <p className="mt-2 text-2xl font-bold text-red-600">
              {cancelledAppointments.length}
            </p>
          </div>
        </div>

        {/* FILTERS */}
        <div className="mb-6 overflow-x-auto rounded-xl border border-gray-200 bg-white p-2 shadow-sm">
          <div className="flex min-w-max gap-2">
            {filters.map((filter) => (
              <button
                key={filter.key}
                type="button"
                onClick={() =>
                  setActiveFilter(filter.key)
                }
                className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                  activeFilter === filter.key
                    ? "bg-blue-600 text-white"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                {filter.label} ({filter.count})
              </button>
            ))}
          </div>
        </div>

        {/* APPOINTMENTS */}
        {filteredAppointments.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-50">
              <CalendarDays
                size={30}
                className="text-blue-500"
              />
            </div>

            <h2 className="text-lg font-semibold text-gray-900">
              No appointments found
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
              {activeFilter === "all"
                ? "You don't have any appointments yet."
                : `You don't have any ${activeFilter} appointments.`}
            </p>

            <Link
              href="/patient/dashboard/find-doctor"
              className="mt-5 inline-flex rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Find a Doctor
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredAppointments.map(
              (appointment) => {
                const status = String(
                  appointment.status
                ).toLowerCase();

                const isCancelled =
                  status === "cancelled" ||
                  status === "rejected";

                const isCompleted =
                  status === "completed";

                const doctorName =
                  getDoctorName(appointment);

                const hasPrescription =
                  Boolean(
                    appointment.prescription
                  );

                return (
                  <div
                    key={appointment.id}
                    className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md"
                  >
                    <div className="flex flex-col gap-5">
                      {/* TOP */}
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                        <div className="flex items-start gap-4">
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-blue-100 text-lg font-bold text-blue-600">
                            {getInitials(
                              doctorName
                            )}
                          </div>

                          <div>
                            <h2 className="text-lg font-semibold text-gray-900">
                              {doctorName}
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                              {getSpecialty(
                                appointment
                              )}
                            </p>

                            <span
                              className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusClass(
                                status
                              )}`}
                            >
                              {getStatusLabel(
                                status
                              )}
                            </span>
                          </div>
                        </div>

                        <div className="text-left lg:text-right">
                          <p className="text-xs text-gray-400">
                            Appointment ID
                          </p>

                          <p className="mt-1 text-sm font-semibold text-gray-700">
                            {appointment.id}
                          </p>
                        </div>
                      </div>

                      {/* DETAILS */}
                      <div className="grid grid-cols-2 gap-4 rounded-xl bg-gray-50 p-4 sm:grid-cols-4">
                        <div>
                          <p className="text-xs text-gray-400">
                            Date
                          </p>

                          <p className="mt-1 text-sm font-medium text-gray-800">
                            {formatDate(
                              appointment.date
                            )}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-gray-400">
                            Time
                          </p>

                          <p className="mt-1 text-sm font-medium text-gray-800">
                            {formatTime(
                              appointment.startTime
                            )}

                            {appointment.endTime
                              ? ` - ${formatTime(
                                  appointment.endTime
                                )}`
                              : ""}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-gray-400">
                            Fee
                          </p>

                          <p className="mt-1 text-sm font-medium text-gray-800">
                            {getFee(
                              appointment
                            )}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-gray-400">
                            Prescription
                          </p>

                          <p
                            className={`mt-1 text-sm font-medium ${
                              hasPrescription
                                ? "text-green-600"
                                : "text-gray-500"
                            }`}
                          >
                            {hasPrescription
                              ? "Available"
                              : "Not available"}
                          </p>
                        </div>
                      </div>

                      {/* ACTIONS */}
                      <div className="flex flex-wrap gap-2 border-t border-gray-100 pt-4">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedAppointment(
                              appointment
                            )
                          }
                          className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                        >
                          <Eye size={16} />
                          View Details
                        </button>

                        {!isCancelled &&
                          !isCompleted && (
                            <button
                              type="button"
                              onClick={() =>
                                handleCancel(
                                  appointment.id
                                )
                              }
                              className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
                            >
                              <XCircle
                                size={16}
                              />
                              Cancel
                            </button>
                          )}

                        {isCompleted && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                openPrescription(
                                  appointment
                                )
                              }
                              disabled={
                                !hasPrescription
                              }
                              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold ${
                                hasPrescription
                                  ? "bg-blue-600 text-white hover:bg-blue-700"
                                  : "cursor-not-allowed bg-gray-100 text-gray-400"
                              }`}
                            >
                              <FileText
                                size={16}
                              />
                              View Prescription
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                downloadPrescription(
                                  appointment
                                )
                              }
                              disabled={
                                !hasPrescription
                              }
                              className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold ${
                                hasPrescription
                                  ? "border-blue-200 text-blue-600 hover:bg-blue-50"
                                  : "cursor-not-allowed border-gray-200 text-gray-400"
                              }`}
                            >
                              <Download
                                size={16}
                              />
                              Download PDF
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                openReview(
                                  appointment
                                )
                              }
                              className="inline-flex items-center gap-2 rounded-lg border border-purple-200 px-4 py-2 text-sm font-semibold text-purple-600 hover:bg-purple-50"
                            >
                              <MessageSquare
                                size={16}
                              />
                              Review
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                handleRebook(
                                  appointment
                                )
                              }
                              className="inline-flex items-center gap-2 rounded-lg border border-green-200 px-4 py-2 text-sm font-semibold text-green-600 hover:bg-green-50"
                            >
                              <RefreshCw
                                size={16}
                              />
                              Rebook
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              }
            )}
          </div>
        )}
      </div>

      {/* APPOINTMENT DETAILS MODAL */}
      {selectedAppointment && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onMouseDown={() =>
            setSelectedAppointment(null)
          }
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onMouseDown={(event) =>
              event.stopPropagation()
            }
          >
            <div className="sticky top-0 flex items-center justify-between border-b border-gray-100 bg-white p-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
                  Appointment Details
                </p>

                <h2 className="mt-1 text-xl font-bold text-gray-900">
                  {getDoctorName(
                    selectedAppointment
                  )}
                </h2>
              </div>

              <button
                type="button"
                onClick={() =>
                  setSelectedAppointment(null)
                }
                className="grid h-9 w-9 place-items-center rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              <div className="flex items-center gap-4 rounded-xl bg-blue-50 p-4">
                <div className="grid h-12 w-12 place-items-center rounded-full bg-blue-600 font-bold text-white">
                  {getInitials(
                    getDoctorName(
                      selectedAppointment
                    )
                  )}
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900">
                    {getDoctorName(
                      selectedAppointment
                    )}
                  </h3>

                  <p className="text-sm text-gray-500">
                    {getSpecialty(
                      selectedAppointment
                    )}
                  </p>
                </div>

                <div className="ml-auto">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusClass(
                      String(
                        selectedAppointment.status
                      )
                    )}`}
                  >
                    {getStatusLabel(
                      String(
                        selectedAppointment.status
                      )
                    )}
                  </span>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-gray-100 p-4">
                  <p className="text-xs text-gray-400">
                    Appointment ID
                  </p>

                  <p className="mt-1 text-sm font-semibold text-gray-800">
                    {selectedAppointment.id}
                  </p>
                </div>

                <div className="rounded-xl border border-gray-100 p-4">
                  <p className="text-xs text-gray-400">
                    Date
                  </p>

                  <p className="mt-1 text-sm font-semibold text-gray-800">
                    {formatDate(
                      selectedAppointment.date
                    )}
                  </p>
                </div>

                <div className="rounded-xl border border-gray-100 p-4">
                  <p className="text-xs text-gray-400">
                    Time
                  </p>

                  <p className="mt-1 text-sm font-semibold text-gray-800">
                    {formatTime(
                      selectedAppointment.startTime
                    )}
                  </p>
                </div>

                <div className="rounded-xl border border-gray-100 p-4">
                  <p className="text-xs text-gray-400">
                    Consultation Fee
                  </p>

                  <p className="mt-1 text-sm font-semibold text-gray-800">
                    {getFee(
                      selectedAppointment
                    )}
                  </p>
                </div>

                <div className="rounded-xl border border-gray-100 p-4">
                  <p className="text-xs text-gray-400">
                    Consultation Type
                  </p>

                  <p className="mt-1 flex items-center gap-2 text-sm font-semibold text-gray-800">
                    <Stethoscope
                      size={15}
                      className="text-blue-500"
                    />
                    {(selectedAppointment as any)
                      .consultationType ||
                      (selectedAppointment as any)
                        .mode ||
                      "In clinic"}
                  </p>
                </div>

                <div className="rounded-xl border border-gray-100 p-4">
                  <p className="text-xs text-gray-400">
                    Patient
                  </p>

                  <p className="mt-1 text-sm font-semibold text-gray-800">
                    {selectedAppointment.patientName ||
                      "Patient"}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-gray-100 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                  Reason for Visit
                </p>

                <p className="mt-2 text-sm text-gray-700">
                  {(selectedAppointment as any)
                    .reason ||
                    (selectedAppointment as any)
                      .symptoms ||
                    "No reason provided"}
                </p>
              </div>

              {String(
                selectedAppointment.status
              ).toLowerCase() === "completed" && (
                <div className="flex flex-wrap gap-2 border-t border-gray-100 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedAppointment(
                        null
                      );
                      openPrescription(
                        selectedAppointment
                      );
                    }}
                    disabled={
                      !selectedAppointment.prescription
                    }
                    className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold ${
                      selectedAppointment.prescription
                        ? "bg-blue-600 text-white hover:bg-blue-700"
                        : "cursor-not-allowed bg-gray-100 text-gray-400"
                    }`}
                  >
                    <FileText size={16} />
                    View Prescription
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      downloadPrescription(
                        selectedAppointment
                      )
                    }
                    disabled={
                      !selectedAppointment.prescription
                    }
                    className="inline-flex items-center gap-2 rounded-lg border border-blue-200 px-4 py-2 text-sm font-semibold text-blue-600 hover:bg-blue-50 disabled:cursor-not-allowed disabled:text-gray-400"
                  >
                    <Download size={16} />
                    Download PDF
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      openReview(
                        selectedAppointment
                      )
                    }
                    className="inline-flex items-center gap-2 rounded-lg border border-purple-200 px-4 py-2 text-sm font-semibold text-purple-600 hover:bg-purple-50"
                  >
                    <MessageSquare
                      size={16}
                    />
                    Review
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleRebook(
                        selectedAppointment
                      )
                    }
                    className="inline-flex items-center gap-2 rounded-lg border border-green-200 px-4 py-2 text-sm font-semibold text-green-600 hover:bg-green-50"
                  >
                    <RefreshCw size={16} />
                    Rebook Appointment
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* PRESCRIPTION MODAL */}
      {selectedPrescription && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4"
          onMouseDown={() =>
            setSelectedPrescription(null)
          }
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onMouseDown={(event) =>
              event.stopPropagation()
            }
          >
            <div className="sticky top-0 flex items-center justify-between border-b border-gray-100 bg-white p-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
                  MediCare
                </p>

                <h2 className="mt-1 text-xl font-bold text-gray-900">
                  Prescription
                </h2>
              </div>

              <button
                type="button"
                onClick={() =>
                  setSelectedPrescription(null)
                }
                className="grid h-9 w-9 place-items-center rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              <div className="rounded-xl bg-blue-50 p-4">
                <p className="text-sm font-semibold text-blue-700">
                  Diagnosis
                </p>

                <p className="mt-1 text-sm text-gray-700">
                  {selectedPrescription.diagnosis ||
                    "Not specified"}
                </p>
              </div>

              {selectedPrescription.symptoms && (
                <div>
                  <p className="text-sm font-semibold text-gray-800">
                    Symptoms
                  </p>

                  <p className="mt-1 text-sm text-gray-600">
                    {selectedPrescription.symptoms}
                  </p>
                </div>
              )}

              <div>
                <div className="mb-3 flex items-center gap-2">
                  <FileText
                    size={18}
                    className="text-blue-600"
                  />

                  <h3 className="font-bold text-gray-900">
                    Medicines
                  </h3>
                </div>

                {selectedPrescription.medicines &&
                selectedPrescription.medicines.length >
                  0 ? (
                  <div className="space-y-3">
                    {selectedPrescription.medicines.map(
                      (medicine, index) => (
                        <div
                          key={
                            medicine.id ||
                            index
                          }
                          className="rounded-xl border border-gray-200 p-4"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="font-semibold text-gray-900">
                                {index + 1}.{" "}
                                {medicine.name}
                              </p>

                              <p className="mt-1 text-sm text-blue-600">
                                {medicine.dosage}
                              </p>
                            </div>

                            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                              {medicine.duration}
                            </span>
                          </div>

                          <div className="mt-3 grid gap-2 text-sm text-gray-600 sm:grid-cols-2">
                            <p>
                              <strong>
                                Frequency:
                              </strong>{" "}
                              {
                                medicine.frequency
                              }
                            </p>

                            <p>
                              <strong>
                                Instructions:
                              </strong>{" "}
                              {
                                medicine.instructions
                              }
                            </p>
                          </div>
                        </div>
                      )
                    )}
                  </div>
                ) : (
                  <p className="rounded-xl bg-gray-50 p-4 text-sm text-gray-500">
                    No medicines prescribed.
                  </p>
                )}
              </div>

              {selectedPrescription.advice && (
                <div className="rounded-xl border border-gray-200 p-4">
                  <p className="font-semibold text-gray-800">
                    Doctor's Advice
                  </p>

                  <p className="mt-2 text-sm text-gray-600">
                    {selectedPrescription.advice}
                  </p>
                </div>
              )}

              {selectedPrescription.followUp && (
                <div className="rounded-xl border border-gray-200 p-4">
                  <p className="font-semibold text-gray-800">
                    Follow-up
                  </p>

                  <p className="mt-2 text-sm text-gray-600">
                    {selectedPrescription.followUp}
                  </p>
                </div>
              )}

              <div className="flex justify-end border-t border-gray-100 pt-4">
                <button
                  type="button"
                  onClick={() =>
                    setSelectedPrescription(null)
                  }
                  className="rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-gray-800"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* REVIEW MODAL */}
      {isReviewOpen &&
        reviewAppointment && (
          <div
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/40 p-4"
            onMouseDown={() =>
              setIsReviewOpen(false)
            }
          >
            <div
              className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
              onMouseDown={(event) =>
                event.stopPropagation()
              }
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-purple-600">
                    Patient Review
                  </p>

                  <h2 className="mt-1 text-xl font-bold text-gray-900">
                    Review Doctor
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setIsReviewOpen(false)
                  }
                  className="grid h-9 w-9 place-items-center rounded-lg bg-gray-100 text-gray-600"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="mt-5 rounded-xl bg-gray-50 p-4">
                <p className="text-sm text-gray-500">
                  Doctor
                </p>

                <p className="mt-1 font-semibold text-gray-900">
                  {getDoctorName(
                    reviewAppointment
                  )}
                </p>

                <p className="mt-1 text-sm text-gray-500">
                  {getSpecialty(
                    reviewAppointment
                  )}
                </p>
              </div>

              <div className="mt-5">
                <p className="text-sm font-semibold text-gray-700">
                  Rating
                </p>

                <div className="mt-2 flex gap-2">
                  {[1, 2, 3, 4, 5].map(
                    (star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() =>
                          setRating(star)
                        }
                        className={`text-3xl transition ${
                          star <= rating
                            ? "text-yellow-400"
                            : "text-gray-300"
                        }`}
                      >
                        ★
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="mt-5">
                <label className="text-sm font-semibold text-gray-700">
                  Comment
                </label>

                <textarea
                  rows={4}
                  value={reviewComment}
                  onChange={(event) =>
                    setReviewComment(
                      event.target.value
                    )
                  }
                  placeholder="Share your experience with the doctor..."
                  className="mt-2 w-full rounded-xl border border-gray-200 p-3 text-sm text-gray-700 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                />
              </div>

              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setIsReviewOpen(false)
                  }
                  className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={submitReview}
                  className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Submit Review
                </button>
              </div>
            </div>
          </div>
        )}
    </div>
  );
}