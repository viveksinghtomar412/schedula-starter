"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertCircle,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Edit3,
  Eye,
  FileText,
  Filter,
  Mail,
  MoreVertical,
  Pill,
  Plus,
  Printer,
  Search,
  Send,
  Stethoscope,
  Trash2,
  User,
  Users,
  X,
  ArrowUpRight,
  TrendingUp,
  ClipboardList,
} from "lucide-react";

type Medicine = {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
};

type PrescriptionStatus = "Draft" | "Issued";

type Prescription = {
  id: string;
  patientId: string;
  patientName: string;
  patientEmail?: string;
  date: string;
  diagnosis: string;
  symptoms: string;
  medicines: Medicine[];
  notes: string;
  followUpDate: string;
  status: PrescriptionStatus;
  doctorName: string;
};

const STORAGE_KEY = "medicare_prescriptions";

const emptyMedicine = (): Medicine => ({
  id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
  name: "",
  dosage: "",
  frequency: "",
  duration: "",
  instructions: "",
});

const getToday = () => {
  const d = new Date();

  return `${d.getFullYear()}-${String(
    d.getMonth() + 1
  ).padStart(2, "0")}-${String(d.getDate()).padStart(
    2,
    "0"
  )}`;
};

const formatDate = (value?: string) => {
  if (!value) return "Not scheduled";

  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function PrescriptionsPage() {
  const [doctorName, setDoctorName] = useState("Doctor");
  const [doctorEmail, setDoctorEmail] = useState("");

  const [prescriptions, setPrescriptions] = useState<
    Prescription[]
  >([]);

  const [hydrated, setHydrated] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "All" | PrescriptionStatus
  >("All");

  const [showCreateModal, setShowCreateModal] =
    useState(false);

  const [showViewModal, setShowViewModal] =
    useState(false);

  const [showDeleteModal, setShowDeleteModal] =
    useState(false);

  const [selectedPrescription, setSelectedPrescription] =
    useState<Prescription | null>(null);

  const [deleteTarget, setDeleteTarget] =
    useState<Prescription | null>(null);

  const [editingId, setEditingId] = useState<string | null>(
    null
  );

  const [toast, setToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // FORM
  const [patientName, setPatientName] = useState("");
  const [patientEmail, setPatientEmail] = useState("");
  const [diagnosis, setDiagnosis] = useState("");
  const [symptoms, setSymptoms] = useState("");
  const [notes, setNotes] = useState("");
  const [followUpDate, setFollowUpDate] = useState("");
  const [status, setStatus] =
    useState<PrescriptionStatus>("Issued");

  const [medicines, setMedicines] = useState<Medicine[]>([
    emptyMedicine(),
  ]);

  // --------------------------------------------------
  // TOAST
  // --------------------------------------------------

  const showToast = (
    message: string,
    type: "success" | "error" = "success"
  ) => {
    setToast({ message, type });

    window.setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  // --------------------------------------------------
  // LOAD DOCTOR
  // --------------------------------------------------

  useEffect(() => {
    try {
      const keys = [
        "currentUser",
        "medicare_current_user",
        "user",
      ];

      for (const key of keys) {
        const raw = localStorage.getItem(key);

        if (!raw) continue;

        try {
          const user = JSON.parse(raw);

          if (user) {
            setDoctorName(
              user.name ||
                user.fullName ||
                user.doctorName ||
                "Doctor"
            );

            setDoctorEmail(
              user.email ||
                user.doctorEmail ||
                ""
            );

            break;
          }
        } catch {
          continue;
        }
      }
    } catch {
      // ignore
    }
  }, []);

  // --------------------------------------------------
  // LOAD DATA
  // --------------------------------------------------

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (saved) {
        const parsed = JSON.parse(saved);

        if (Array.isArray(parsed)) {
          setPrescriptions(parsed);
        }
      }
    } catch (error) {
      console.error(error);
    } finally {
      setHydrated(true);
    }
  }, []);

  // --------------------------------------------------
  // SAVE DATA
  // --------------------------------------------------

  useEffect(() => {
    if (!hydrated) return;

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(prescriptions)
    );
  }, [prescriptions, hydrated]);

  // --------------------------------------------------
  // FILTERED DATA
  // --------------------------------------------------

  const filteredPrescriptions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return prescriptions.filter((item) => {
      const matchesSearch =
        !query ||
        item.patientName
          .toLowerCase()
          .includes(query) ||
        item.patientEmail
          ?.toLowerCase()
          .includes(query) ||
        item.diagnosis
          .toLowerCase()
          .includes(query) ||
        item.id.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "All" ||
        item.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [
    prescriptions,
    searchQuery,
    statusFilter,
  ]);

  // --------------------------------------------------
  // STATS
  // --------------------------------------------------

  const stats = useMemo(() => {
    const issued = prescriptions.filter(
      (item) => item.status === "Issued"
    ).length;

    const drafts = prescriptions.filter(
      (item) => item.status === "Draft"
    ).length;

    const today = prescriptions.filter(
      (item) => item.date === getToday()
    ).length;

    const medicineCount = prescriptions.reduce(
      (sum, item) => sum + item.medicines.length,
      0
    );

    const followUps = prescriptions.filter(
      (item) =>
        item.followUpDate &&
        new Date(`${item.followUpDate}T00:00:00`) >=
          new Date(`${getToday()}T00:00:00`)
    ).length;

    return {
      total: prescriptions.length,
      issued,
      drafts,
      today,
      medicineCount,
      followUps,
    };
  }, [prescriptions]);

  const issuePercentage =
    stats.total > 0
      ? Math.round((stats.issued / stats.total) * 100)
      : 0;

  const draftPercentage =
    stats.total > 0
      ? Math.round((stats.drafts / stats.total) * 100)
      : 0;

  // --------------------------------------------------
  // FORM RESET
  // --------------------------------------------------

  const resetForm = () => {
    setPatientName("");
    setPatientEmail("");
    setDiagnosis("");
    setSymptoms("");
    setNotes("");
    setFollowUpDate("");
    setStatus("Issued");
    setMedicines([emptyMedicine()]);
    setEditingId(null);
  };

  const openCreate = () => {
    resetForm();
    setShowCreateModal(true);
  };

  const closeCreate = () => {
    setShowCreateModal(false);
    resetForm();
  };

  // --------------------------------------------------
  // MEDICINES
  // --------------------------------------------------

  const addMedicine = () => {
    setMedicines((current) => [
      ...current,
      emptyMedicine(),
    ]);
  };

  const removeMedicine = (id: string) => {
    setMedicines((current) => {
      if (current.length === 1) {
        return current;
      }

      return current.filter(
        (medicine) => medicine.id !== id
      );
    });
  };

  const updateMedicine = (
    id: string,
    field: keyof Medicine,
    value: string
  ) => {
    setMedicines((current) =>
      current.map((medicine) =>
        medicine.id === id
          ? {
              ...medicine,
              [field]: value,
            }
          : medicine
      )
    );
  };

  // --------------------------------------------------
  // SAVE
  // --------------------------------------------------

  const savePrescription = () => {
    const cleanPatient = patientName.trim();
    const cleanDiagnosis = diagnosis.trim();

    if (!cleanPatient) {
      showToast(
        "Please enter patient name.",
        "error"
      );
      return;
    }

    if (!cleanDiagnosis) {
      showToast(
        "Please enter diagnosis.",
        "error"
      );
      return;
    }

    const validMedicines = medicines
      .filter((medicine) =>
        medicine.name.trim()
      )
      .map((medicine) => ({
        ...medicine,
        name: medicine.name.trim(),
        dosage: medicine.dosage.trim(),
        frequency: medicine.frequency.trim(),
        duration: medicine.duration.trim(),
        instructions:
          medicine.instructions.trim(),
      }));

    if (validMedicines.length === 0) {
      showToast(
        "Add at least one medicine.",
        "error"
      );
      return;
    }

    if (editingId) {
      setPrescriptions((current) =>
        current.map((item) =>
          item.id === editingId
            ? {
                ...item,
                patientName: cleanPatient,
                patientEmail:
                  patientEmail.trim(),
                diagnosis: cleanDiagnosis,
                symptoms: symptoms.trim(),
                notes: notes.trim(),
                followUpDate,
                status,
                medicines: validMedicines,
                doctorName,
              }
            : item
        )
      );

      showToast(
        "Prescription updated successfully."
      );
    } else {
      const newPrescription: Prescription = {
        id: `RX-${Date.now()}`,
        patientId: `PAT-${Date.now()}`,
        patientName: cleanPatient,
        patientEmail:
          patientEmail.trim(),
        date: getToday(),
        diagnosis: cleanDiagnosis,
        symptoms: symptoms.trim(),
        medicines: validMedicines,
        notes: notes.trim(),
        followUpDate,
        status,
        doctorName,
      };

      setPrescriptions((current) => [
        newPrescription,
        ...current,
      ]);

      showToast(
        status === "Issued"
          ? "Prescription issued successfully."
          : "Prescription saved as draft."
      );
    }

    closeCreate();
  };

  // --------------------------------------------------
  // EDIT
  // --------------------------------------------------

  const editPrescription = (
    prescription: Prescription
  ) => {
    setEditingId(prescription.id);
    setPatientName(prescription.patientName);
    setPatientEmail(
      prescription.patientEmail || ""
    );
    setDiagnosis(prescription.diagnosis);
    setSymptoms(prescription.symptoms);
    setNotes(prescription.notes);
    setFollowUpDate(
      prescription.followUpDate
    );
    setStatus(prescription.status);
    setMedicines(
      prescription.medicines.length
        ? prescription.medicines
        : [emptyMedicine()]
    );

    setShowCreateModal(true);
  };

  // --------------------------------------------------
  // VIEW
  // --------------------------------------------------

  const openView = (
    prescription: Prescription
  ) => {
    setSelectedPrescription(prescription);
    setShowViewModal(true);
  };

  // --------------------------------------------------
  // ISSUE
  // --------------------------------------------------

  const issuePrescription = (id: string) => {
    setPrescriptions((current) =>
      current.map((item) =>
        item.id === id
          ? {
              ...item,
              status: "Issued",
            }
          : item
      )
    );

    if (
      selectedPrescription?.id === id
    ) {
      setSelectedPrescription({
        ...selectedPrescription,
        status: "Issued",
      });
    }

    showToast(
      "Prescription issued to patient."
    );
  };

  // --------------------------------------------------
  // DELETE
  // --------------------------------------------------

  const askDelete = (
    prescription: Prescription
  ) => {
    setDeleteTarget(prescription);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;

    setPrescriptions((current) =>
      current.filter(
        (item) =>
          item.id !== deleteTarget.id
      )
    );

    if (
      selectedPrescription?.id ===
      deleteTarget.id
    ) {
      setSelectedPrescription(null);
      setShowViewModal(false);
    }

    setShowDeleteModal(false);
    setDeleteTarget(null);

    showToast(
      "Prescription deleted successfully."
    );
  };

  // --------------------------------------------------
  // PRINT
  // --------------------------------------------------

  const printPrescription = () => {
    window.print();
  };

  // --------------------------------------------------
  // LOGOUT
  // --------------------------------------------------

  const logout = () => {
    localStorage.removeItem("currentUser");
    localStorage.removeItem(
      "medicare_current_user"
    );
    localStorage.removeItem("user");

    window.location.href =
      "/doctor-login";
  };

  return (
    <div className="min-h-screen bg-[#f6f9fc] text-slate-900">
      <style jsx global>{`
        @keyframes fadeUp {
          from {
            opacity: 0;
            transform: translateY(12px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes scaleIn {
          from {
            opacity: 0;
            transform: scale(0.96);
          }

          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(20px);
          }

          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes progress {
          from {
            width: 0;
          }
        }

        .animate-fade-up {
          animation: fadeUp 0.45s ease-out both;
        }

        .animate-scale-in {
          animation: scaleIn 0.25s ease-out both;
        }

        .animate-slide-in {
          animation: slideIn 0.3s ease-out both;
        }

        .animate-progress {
          animation: progress 0.8s ease-out both;
        }

        .input-style {
          width: 100%;
          border-radius: 0.75rem;
          border: 1px solid rgb(226 232 240);
          background: white;
          padding: 0.75rem 0.875rem;
          font-size: 0.875rem;
          outline: none;
          transition: all 0.2s;
        }

        .input-style:focus {
          border-color: rgb(59 130 246);
          box-shadow:
            0 0 0 3px
              rgb(219 234 254);
        }

        @media print {
          body * {
            visibility: hidden;
          }

          #prescription-print-area,
          #prescription-print-area * {
            visibility: visible;
          }

          #prescription-print-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            background: white;
          }

          .no-print {
            display: none !important;
          }
        }
      `}</style>

      {/* SIDEBAR */}

      <div className="flex min-h-screen">
        <aside className="no-print hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:flex lg:flex-col">
          <div className="border-b border-slate-200 p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-100">
                <Activity size={23} />
              </div>

              <div>
                <h1 className="font-bold text-slate-900">
                  MediCare
                </h1>

                <p className="text-xs text-slate-500">
                  Doctor Portal
                </p>
              </div>
            </div>
          </div>

          <nav className="flex-1 space-y-1 p-4">
            <NavItem
              href="/doctor/dashboard"
              icon={<Activity size={18} />}
              label="Dashboard"
            />

            <NavItem
              href="/doctor/dashboard/appointments"
              icon={<CalendarDays size={18} />}
              label="Appointments"
            />

            <NavItem
              href="/doctor/dashboard/patients"
              icon={<Users size={18} />}
              label="Patients"
            />

            <NavItem
              href="/doctor/dashboard/availability"
              icon={<Clock3 size={18} />}
              label="Availability"
            />

            <NavItem
              href="/doctor/dashboard/prescriptions"
              icon={<FileText size={18} />}
              label="Prescriptions"
              active
            />

            <NavItem
              href="/doctor/dashboard/profile"
              icon={<User size={18} />}
              label="Profile"
            />

            <NavItem
              href="/doctor/dashboard/calendar"
              icon={<CalendarDays size={18} />}
              label="Calendar"
            />
          </nav>

          <div className="border-t border-slate-200 p-4">
            <button
              onClick={logout}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
            >
              Logout
            </button>
          </div>
        </aside>

        {/* MAIN */}

        <main className="min-w-0 flex-1">
          {/* HEADER */}

          <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 px-4 py-4 backdrop-blur md:px-8">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <span>Doctor Portal</span>
                  <ChevronRight size={13} />
                  <span className="text-blue-600">
                    Prescriptions
                  </span>
                </div>

                <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
                  Prescription Management
                </h2>
              </div>

              <div className="flex items-center gap-3">
                <div className="hidden text-right md:block">
                  <p className="text-sm font-bold text-slate-800">
                    Dr. {doctorName}
                  </p>

                  <p className="text-xs text-slate-500">
                    {doctorEmail ||
                      "Medical Professional"}
                  </p>
                </div>

                <div className="flex h-11 w-11 items-center justify-center rounded-full border-4 border-blue-50 bg-blue-600 font-bold text-white shadow-sm">
                  {doctorName
                    .charAt(0)
                    .toUpperCase()}
                </div>
              </div>
            </div>
          </header>

          <div className="p-4 md:p-8">
            {/* HERO */}

            <section className="animate-fade-up relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-blue-600 to-cyan-600 p-6 text-white shadow-xl shadow-blue-100 md:p-8">
              <div className="relative z-10 max-w-2xl">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold backdrop-blur">
                  <Stethoscope size={14} />
                  Clinical Prescription Center
                </div>

                <h1 className="text-2xl font-bold md:text-3xl">
                  Keep every prescription
                  organized and accessible.
                </h1>

                <p className="mt-3 max-w-xl text-sm leading-6 text-blue-100 md:text-base">
                  Create, manage, issue and review
                  patient prescriptions from one
                  professional workspace.
                </p>

                <button
                  onClick={openCreate}
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-blue-700 shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl"
                >
                  <Plus size={18} />
                  New Prescription
                </button>
              </div>

              <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10" />
              <div className="absolute -bottom-32 right-24 h-72 w-72 rounded-full bg-cyan-300/10" />

              <FileText
                className="absolute bottom-7 right-8 hidden text-white/10 md:block"
                size={150}
              />
            </section>

            {/* STAT CARDS */}

            <section className="mt-6 grid grid-cols-2 gap-4 xl:grid-cols-5">
              <StatCard
                title="Total"
                value={stats.total}
                subtitle="All prescriptions"
                icon={<FileText size={20} />}
                delay="0ms"
              />

              <StatCard
                title="Issued"
                value={stats.issued}
                subtitle={`${issuePercentage}% of total`}
                icon={<CheckCircle2 size={20} />}
                tone="green"
                delay="70ms"
              />

              <StatCard
                title="Drafts"
                value={stats.drafts}
                subtitle={`${draftPercentage}% of total`}
                icon={<Clock3 size={20} />}
                tone="amber"
                delay="140ms"
              />

              <StatCard
                title="Today"
                value={stats.today}
                subtitle="Created today"
                icon={<CalendarDays size={20} />}
                tone="purple"
                delay="210ms"
              />

              <StatCard
                title="Follow-ups"
                value={stats.followUps}
                subtitle="Scheduled"
                icon={<TrendingUp size={20} />}
                tone="cyan"
                delay="280ms"
              />
            </section>

            {/* ANALYTICS */}

            <section className="mt-6 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
              {/* STATUS GRAPH */}

              <div className="animate-fade-up rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                      Analytics
                    </p>

                    <h3 className="mt-1 text-lg font-bold text-slate-900">
                      Prescription Overview
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      Current prescription status
                      distribution
                    </p>
                  </div>

                  <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                    <Activity size={20} />
                  </div>
                </div>

                <div className="mt-7 grid gap-5 md:grid-cols-2">
                  <AnalyticsBar
                    title="Issued"
                    value={stats.issued}
                    percentage={issuePercentage}
                    type="issued"
                  />

                  <AnalyticsBar
                    title="Draft"
                    value={stats.drafts}
                    percentage={draftPercentage}
                    type="draft"
                  />
                </div>

                <div className="mt-7 grid grid-cols-3 gap-3">
                  <MiniMetric
                    label="Total"
                    value={stats.total}
                  />

                  <MiniMetric
                    label="Medicines"
                    value={stats.medicineCount}
                  />

                  <MiniMetric
                    label="Follow-ups"
                    value={stats.followUps}
                  />
                </div>
              </div>

              {/* QUICK INSIGHT */}

              <div className="animate-fade-up rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                      Quick Insight
                    </p>

                    <h3 className="mt-1 text-lg font-bold text-slate-900">
                      Clinical Activity
                    </h3>
                  </div>

                  <ArrowUpRight
                    size={20}
                    className="text-slate-400"
                  />
                </div>

                <div className="mt-5 space-y-4">
                  <InsightRow
                    icon={
                      <CheckCircle2 size={17} />
                    }
                    title="Issued prescriptions"
                    value={stats.issued}
                    text="Ready for patient"
                    type="green"
                  />

                  <InsightRow
                    icon={<Clock3 size={17} />}
                    title="Pending drafts"
                    value={stats.drafts}
                    text="Need clinical action"
                    type="amber"
                  />

                  <InsightRow
                    icon={
                      <CalendarDays size={17} />
                    }
                    title="Upcoming follow-ups"
                    value={stats.followUps}
                    text="Scheduled patient reviews"
                    type="blue"
                  />
                </div>

                <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50 p-4">
                  <p className="text-xs font-semibold text-blue-600">
                    Prescription workflow
                  </p>

                  <div className="mt-2 flex items-center gap-2 text-xs text-blue-800">
                    <span>Create</span>
                    <ChevronRight size={13} />
                    <span>Review</span>
                    <ChevronRight size={13} />
                    <span>Issue</span>
                    <ChevronRight size={13} />
                    <span>Follow-up</span>
                  </div>
                </div>
              </div>
            </section>

            {/* SEARCH */}

            <section className="no-print mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:p-5">
              <div className="flex flex-col gap-4 xl:flex-row xl:items-center">
                <div className="relative flex-1">
                  <Search
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    value={searchQuery}
                    onChange={(e) =>
                      setSearchQuery(e.target.value)
                    }
                    placeholder="Search by patient, diagnosis, email or prescription ID..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                  />
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <div className="relative">
                    <Filter
                      size={16}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <select
                      value={statusFilter}
                      onChange={(e) =>
                        setStatusFilter(
                          e.target.value as
                            | "All"
                            | PrescriptionStatus
                        )
                      }
                      className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-10 pr-10 text-sm font-medium outline-none focus:border-blue-500 sm:w-44"
                    >
                      <option value="All">
                        All Status
                      </option>

                      <option value="Issued">
                        Issued
                      </option>

                      <option value="Draft">
                        Draft
                      </option>
                    </select>
                  </div>

                  <button
                    onClick={openCreate}
                    className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-100 transition hover:-translate-y-0.5 hover:bg-blue-700"
                  >
                    <Plus size={18} />
                    Create Prescription
                  </button>
                </div>
              </div>
            </section>

            {/* LIST */}

            <section className="no-print mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-200 px-5 py-5 md:px-6">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex items-center gap-2">
                      <ClipboardList
                        size={19}
                        className="text-blue-600"
                      />

                      <h3 className="font-bold text-slate-900">
                        Prescription Records
                      </h3>
                    </div>

                    <p className="mt-1 text-sm text-slate-500">
                      Showing{" "}
                      <span className="font-semibold text-slate-700">
                        {filteredPrescriptions.length}
                      </span>{" "}
                      of {prescriptions.length}{" "}
                      prescription
                      {prescriptions.length !== 1
                        ? "s"
                        : ""}
                    </p>
                  </div>

                  {searchQuery && (
                    <button
                      onClick={() =>
                        setSearchQuery("")
                      }
                      className="text-sm font-semibold text-blue-600 hover:text-blue-700"
                    >
                      Clear search
                    </button>
                  )}
                </div>
              </div>

              {filteredPrescriptions.length === 0 ? (
                <EmptyState
                  hasData={prescriptions.length > 0}
                  onCreate={openCreate}
                  onClear={() => {
                    setSearchQuery("");
                    setStatusFilter("All");
                  }}
                />
              ) : (
                <div className="divide-y divide-slate-100">
                  {filteredPrescriptions.map(
                    (prescription, index) => (
                      <PrescriptionRow
                        key={prescription.id}
                        prescription={prescription}
                        index={index}
                        onView={() =>
                          openView(prescription)
                        }
                        onEdit={() =>
                          editPrescription(
                            prescription
                          )
                        }
                        onDelete={() =>
                          askDelete(
                            prescription
                          )
                        }
                        onIssue={() =>
                          issuePrescription(
                            prescription.id
                          )
                        }
                      />
                    )
                  )}
                </div>
              )}
            </section>

            {/* FUTURE READY */}

            <section className="no-print mt-6 grid gap-4 md:grid-cols-3">
              <FutureCard
                icon={<Users size={20} />}
                title="Patient History"
                text="Keep prescription history connected with patient records."
              />

              <FutureCard
                icon={<CalendarDays size={20} />}
                title="Follow-up Tracking"
                text="Track upcoming reviews and continuing treatment plans."
              />

              <FutureCard
                icon={<Pill size={20} />}
                title="Medication Management"
                text="Expand this section later for medication-level insights."
              />
            </section>
          </div>
        </main>
      </div>

      {/* CREATE / EDIT MODAL */}

      {showCreateModal && (
        <div className="no-print fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm md:p-6">
          <div className="animate-scale-in flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-5 md:px-7">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <FileText size={21} />
                </div>

                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    {editingId
                      ? "Edit Prescription"
                      : "Create New Prescription"}
                  </h2>

                  <p className="text-xs text-slate-500">
                    Add complete clinical information
                    for the patient.
                  </p>
                </div>
              </div>

              <button
                onClick={closeCreate}
                className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={21} />
              </button>
            </div>

            <div className="overflow-y-auto p-5 md:p-7">
              {/* PATIENT */}

              <div className="rounded-2xl border border-blue-100 bg-blue-50/50 p-5">
                <SectionTitle
                  icon={<User size={18} />}
                  title="Patient Information"
                  subtitle="Basic patient details"
                />

                <div className="mt-5 grid gap-4 md:grid-cols-2">
                  <FormField
                    label="Patient Name"
                    required
                  >
                    <input
                      value={patientName}
                      onChange={(e) =>
                        setPatientName(
                          e.target.value
                        )
                      }
                      placeholder="Enter patient full name"
                      className="input-style"
                    />
                  </FormField>

                  <FormField label="Patient Email">
                    <input
                      type="email"
                      value={patientEmail}
                      onChange={(e) =>
                        setPatientEmail(
                          e.target.value
                        )
                      }
                      placeholder="patient@example.com"
                      className="input-style"
                    />
                  </FormField>
                </div>
              </div>

              {/* DIAGNOSIS */}

              <div className="mt-5 rounded-2xl border border-slate-200 p-5">
                <SectionTitle
                  icon={<Stethoscope size={18} />}
                  title="Clinical Details"
                  subtitle="Diagnosis and patient condition"
                />

                <div className="mt-5 grid gap-4 md:grid-cols-2">
                  <FormField
                    label="Diagnosis"
                    required
                  >
                    <input
                      value={diagnosis}
                      onChange={(e) =>
                        setDiagnosis(
                          e.target.value
                        )
                      }
                      placeholder="e.g. Viral Fever"
                      className="input-style"
                    />
                  </FormField>

                  <FormField label="Follow-up Date">
                    <input
                      type="date"
                      value={followUpDate}
                      min={getToday()}
                      onChange={(e) =>
                        setFollowUpDate(
                          e.target.value
                        )
                      }
                      className="input-style"
                    />
                  </FormField>

                  <div className="md:col-span-2">
                    <FormField label="Symptoms">
                      <textarea
                        value={symptoms}
                        onChange={(e) =>
                          setSymptoms(
                            e.target.value
                          )
                        }
                        rows={3}
                        placeholder="Describe symptoms, complaints or clinical observations..."
                        className="input-style resize-none"
                      />
                    </FormField>
                  </div>
                </div>
              </div>

              {/* MEDICINES */}

              <div className="mt-5 rounded-2xl border border-slate-200 p-5">
                <div className="flex items-center justify-between gap-3">
                  <SectionTitle
                    icon={<Pill size={18} />}
                    title="Medication Plan"
                    subtitle={`${medicines.length} medicine ${
                      medicines.length !== 1
                        ? "entries"
                        : "entry"
                    }`}
                  />

                  <button
                    type="button"
                    onClick={addMedicine}
                    className="flex shrink-0 items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-blue-700"
                  >
                    <Plus size={16} />
                    Add Medicine
                  </button>
                </div>

                <div className="mt-5 space-y-4">
                  {medicines.map(
                    (medicine, index) => (
                      <div
                        key={medicine.id}
                        className="animate-fade-up rounded-2xl border border-slate-200 bg-slate-50 p-4 md:p-5"
                      >
                        <div className="mb-4 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-xs font-bold text-white">
                              {index + 1}
                            </div>

                            <div>
                              <p className="text-sm font-bold text-slate-800">
                                Medicine{" "}
                                {index + 1}
                              </p>

                              <p className="text-xs text-slate-400">
                                Medication details
                              </p>
                            </div>
                          </div>

                          {medicines.length >
                            1 && (
                            <button
                              type="button"
                              onClick={() =>
                                removeMedicine(
                                  medicine.id
                                )
                              }
                              className="rounded-lg p-2 text-red-500 transition hover:bg-red-50"
                              title="Remove medicine"
                            >
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                          <FormField label="Medicine Name">
                            <input
                              value={
                                medicine.name
                              }
                              onChange={(e) =>
                                updateMedicine(
                                  medicine.id,
                                  "name",
                                  e.target.value
                                )
                              }
                              placeholder="e.g. Paracetamol"
                              className="input-style"
                            />
                          </FormField>

                          <FormField label="Dosage">
                            <input
                              value={
                                medicine.dosage
                              }
                              onChange={(e) =>
                                updateMedicine(
                                  medicine.id,
                                  "dosage",
                                  e.target.value
                                )
                              }
                              placeholder="e.g. 500 mg"
                              className="input-style"
                            />
                          </FormField>

                          <FormField label="Frequency">
                            <input
                              value={
                                medicine.frequency
                              }
                              onChange={(e) =>
                                updateMedicine(
                                  medicine.id,
                                  "frequency",
                                  e.target.value
                                )
                              }
                              placeholder="e.g. 1-0-1"
                              className="input-style"
                            />
                          </FormField>

                          <FormField label="Duration">
                            <input
                              value={
                                medicine.duration
                              }
                              onChange={(e) =>
                                updateMedicine(
                                  medicine.id,
                                  "duration",
                                  e.target.value
                                )
                              }
                              placeholder="e.g. 5 days"
                              className="input-style"
                            />
                          </FormField>

                          <div className="md:col-span-2">
                            <FormField label="Instructions">
                              <input
                                value={
                                  medicine.instructions
                                }
                                onChange={(e) =>
                                  updateMedicine(
                                    medicine.id,
                                    "instructions",
                                    e.target.value
                                  )
                                }
                                placeholder="e.g. Take after food"
                                className="input-style"
                              />
                            </FormField>
                          </div>
                        </div>
                      </div>
                    )
                  )}
                </div>
              </div>

              {/* NOTES */}

              <div className="mt-5 grid gap-5 md:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 p-5">
                  <SectionTitle
                    icon={<ClipboardList size={18} />}
                    title="Doctor Notes"
                    subtitle="Additional treatment instructions"
                  />

                  <div className="mt-4">
                    <textarea
                      value={notes}
                      onChange={(e) =>
                        setNotes(
                          e.target.value
                        )
                      }
                      rows={5}
                      placeholder="Add additional clinical instructions..."
                      className="input-style resize-none"
                    />
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 p-5">
                  <SectionTitle
                    icon={<Send size={18} />}
                    title="Prescription Status"
                    subtitle="Choose how to save this prescription"
                  />

                  <div className="mt-4 grid gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        setStatus("Issued")
                      }
                      className={`rounded-xl border p-4 text-left transition ${
                        status === "Issued"
                          ? "border-green-300 bg-green-50"
                          : "border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-100 text-green-600">
                          <CheckCircle2
                            size={18}
                          />
                        </div>

                        <div>
                          <p className="text-sm font-bold text-slate-900">
                            Issue Prescription
                          </p>

                          <p className="text-xs text-slate-500">
                            Ready for patient
                          </p>
                        </div>

                        {status ===
                          "Issued" && (
                          <Check
                            size={18}
                            className="ml-auto text-green-600"
                          />
                        )}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setStatus("Draft")
                      }
                      className={`rounded-xl border p-4 text-left transition ${
                        status === "Draft"
                          ? "border-amber-300 bg-amber-50"
                          : "border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
                          <Clock3
                            size={18}
                          />
                        </div>

                        <div>
                          <p className="text-sm font-bold text-slate-900">
                            Save as Draft
                          </p>

                          <p className="text-xs text-slate-500">
                            Continue later
                          </p>
                        </div>

                        {status ===
                          "Draft" && (
                          <Check
                            size={18}
                            className="ml-auto text-amber-600"
                          />
                        )}
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-slate-200 bg-slate-50 px-5 py-4 sm:flex-row sm:justify-end md:px-7">
              <button
                onClick={closeCreate}
                className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-100"
              >
                Cancel
              </button>

              <button
                onClick={savePrescription}
                className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-blue-100 transition hover:-translate-y-0.5 hover:bg-blue-700"
              >
                {editingId ? (
                  <CheckCircle2 size={17} />
                ) : (
                  <Plus size={17} />
                )}

                {editingId
                  ? "Update Prescription"
                  : status === "Issued"
                  ? "Issue Prescription"
                  : "Save Draft"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VIEW MODAL */}

      {showViewModal &&
        selectedPrescription && (
          <div className="no-print fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm md:p-6">
            <div
              id="prescription-print-area"
              className="animate-scale-in flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-slate-200 px-5 py-5 md:px-7">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white">
                    <FileText size={21} />
                  </div>

                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                      Prescription
                    </p>

                    <h2 className="text-lg font-bold text-slate-900">
                      {selectedPrescription.id}
                    </h2>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={printPrescription}
                    className="hidden items-center gap-2 rounded-xl bg-blue-50 px-3 py-2.5 text-sm font-bold text-blue-700 hover:bg-blue-100 sm:flex"
                  >
                    <Printer size={16} />
                    Print / PDF
                  </button>

                  <button
                    onClick={() =>
                      setShowViewModal(false)
                    }
                    className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    <X size={21} />
                  </button>
                </div>
              </div>

              <div className="overflow-y-auto p-5 md:p-7">
                {/* DOCTOR / DATE */}

                <div className="flex flex-col justify-between gap-5 border-b border-slate-200 pb-6 md:flex-row">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Prescribed by
                    </p>

                    <h3 className="mt-1 text-xl font-bold text-slate-900">
                      Dr.{" "}
                      {selectedPrescription.doctorName}
                    </h3>

                    {doctorEmail && (
                      <p className="mt-1 text-sm text-slate-500">
                        {doctorEmail}
                      </p>
                    )}
                  </div>

                  <div className="md:text-right">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Prescription Date
                    </p>

                    <p className="mt-1 font-semibold text-slate-800">
                      {formatDate(
                        selectedPrescription.date
                      )}
                    </p>

                    <div className="mt-2 md:flex md:justify-end">
                      <StatusBadge
                        status={
                          selectedPrescription.status
                        }
                      />
                    </div>
                  </div>
                </div>

                {/* PATIENT */}

                <div className="mt-6 grid gap-4 md:grid-cols-2">
                  <DetailBox
                    title="Patient"
                    icon={<User size={17} />}
                  >
                    <p className="text-lg font-bold text-slate-900">
                      {
                        selectedPrescription.patientName
                      }
                    </p>

                    {selectedPrescription.patientEmail && (
                      <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
                        <Mail size={13} />
                        {
                          selectedPrescription.patientEmail
                        }
                      </p>
                    )}
                  </DetailBox>

                  <DetailBox
                    title="Diagnosis"
                    icon={
                      <Stethoscope size={17} />
                    }
                  >
                    <p className="text-lg font-bold text-slate-900">
                      {
                        selectedPrescription.diagnosis
                      }
                    </p>

                    {selectedPrescription.symptoms && (
                      <p className="mt-1 text-sm text-slate-500">
                        {
                          selectedPrescription.symptoms
                        }
                      </p>
                    )}
                  </DetailBox>
                </div>

                {/* MEDICINES */}

                <div className="mt-7">
                  <div className="mb-4 flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                      <Pill size={18} />
                    </div>

                    <div>
                      <h3 className="font-bold text-slate-900">
                        Medication Plan
                      </h3>

                      <p className="text-xs text-slate-500">
                        {
                          selectedPrescription
                            .medicines.length
                        } prescribed medicines
                      </p>
                    </div>
                  </div>

                  <div className="overflow-hidden rounded-2xl border border-slate-200">
                    {selectedPrescription.medicines.map(
                      (medicine, index) => (
                        <div
                          key={medicine.id}
                          className="border-b border-slate-200 p-5 last:border-0"
                        >
                          <div className="flex gap-4">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-sm font-bold text-white">
                              {index + 1}
                            </div>

                            <div className="min-w-0 flex-1">
                              <h4 className="font-bold text-slate-900">
                                {medicine.name ||
                                  "Medicine"}
                              </h4>

                              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                                <MedicineDetail
                                  label="Dosage"
                                  value={
                                    medicine.dosage ||
                                    "—"
                                  }
                                />

                                <MedicineDetail
                                  label="Frequency"
                                  value={
                                    medicine.frequency ||
                                    "—"
                                  }
                                />

                                <MedicineDetail
                                  label="Duration"
                                  value={
                                    medicine.duration ||
                                    "—"
                                  }
                                />
                              </div>

                              {medicine.instructions && (
                                <div className="mt-3 rounded-xl bg-slate-50 p-3">
                                  <p className="text-xs font-semibold text-slate-400">
                                    Instructions
                                  </p>

                                  <p className="mt-1 text-sm text-slate-700">
                                    {
                                      medicine.instructions
                                    }
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      )
                    )}
                  </div>
                </div>

                {/* NOTES */}

                {selectedPrescription.notes && (
                  <div className="mt-6 rounded-2xl border border-slate-200 p-5">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Doctor Notes
                    </p>

                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                      {
                        selectedPrescription.notes
                      }
                    </p>
                  </div>
                )}

                {/* FOLLOW UP */}

                {selectedPrescription.followUpDate && (
                  <div className="mt-6 flex items-center gap-4 rounded-2xl border border-blue-100 bg-blue-50 p-5">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm">
                      <CalendarDays
                        size={20}
                      />
                    </div>

                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-blue-500">
                        Follow-up Appointment
                      </p>

                      <p className="mt-1 font-bold text-blue-900">
                        {formatDate(
                          selectedPrescription.followUpDate
                        )}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="no-print flex flex-col gap-3 border-t border-slate-200 bg-slate-50 px-5 py-4 sm:flex-row sm:justify-end md:px-7">
                <button
                  onClick={() => {
                    editPrescription(
                      selectedPrescription
                    );
                    setShowViewModal(false);
                  }}
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-100"
                >
                  <Edit3 size={16} />
                  Edit
                </button>

                {selectedPrescription.status ===
                  "Draft" && (
                  <button
                    onClick={() =>
                      issuePrescription(
                        selectedPrescription.id
                      )
                    }
                    className="flex items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-sm font-bold text-white hover:bg-green-700"
                  >
                    <Send size={16} />
                    Issue
                  </button>
                )}

                <button
                  onClick={printPrescription}
                  className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700"
                >
                  <Printer size={16} />
                  Print / Save PDF
                </button>
              </div>
            </div>
          </div>
        )}

      {/* DELETE MODAL */}

      {showDeleteModal &&
        deleteTarget && (
          <div className="no-print fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
            <div className="animate-scale-in w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                <Trash2 size={22} />
              </div>

              <h2 className="mt-5 text-xl font-bold text-slate-900">
                Delete Prescription?
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                This will permanently remove the
                prescription for{" "}
                <span className="font-bold text-slate-700">
                  {deleteTarget.patientName}
                </span>
                .
              </p>

              <div className="mt-5 rounded-xl bg-slate-50 p-4">
                <p className="text-xs text-slate-400">
                  Prescription
                </p>

                <p className="mt-1 font-bold text-slate-800">
                  {deleteTarget.id}
                </p>

                <p className="mt-1 text-sm text-slate-600">
                  {deleteTarget.diagnosis}
                </p>
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => {
                    setShowDeleteModal(false);
                    setDeleteTarget(null);
                  }}
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  onClick={confirmDelete}
                  className="flex-1 rounded-xl bg-red-600 px-4 py-3 text-sm font-bold text-white hover:bg-red-700"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}

      {/* TOAST */}

      {toast && (
        <div className="no-print animate-slide-in fixed bottom-5 right-5 z-[100] w-[calc(100%-2rem)] max-w-sm">
          <div
            className={`flex items-start gap-3 rounded-2xl border bg-white p-4 shadow-2xl ${
              toast.type === "success"
                ? "border-green-200"
                : "border-red-200"
            }`}
          >
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                toast.type === "success"
                  ? "bg-green-50 text-green-600"
                  : "bg-red-50 text-red-600"
              }`}
            >
              {toast.type === "success" ? (
                <CheckCircle2 size={18} />
              ) : (
                <AlertCircle size={18} />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-slate-900">
                {toast.type === "success"
                  ? "Success"
                  : "Action required"}
              </p>

              <p className="mt-0.5 text-xs leading-5 text-slate-500">
                {toast.message}
              </p>
            </div>

            <button
              onClick={() => setToast(null)}
              className="text-slate-400 hover:text-slate-700"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================================================
   COMPONENTS
================================================== */

function NavItem({
  href,
  icon,
  label,
  active = false,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-200 ${
        active
          ? "bg-blue-600 text-white shadow-lg shadow-blue-100"
          : "text-slate-600 hover:translate-x-0.5 hover:bg-slate-100 hover:text-slate-900"
      }`}
    >
      {icon}
      <span>{label}</span>

      {active && (
        <ChevronRight
          size={15}
          className="ml-auto"
        />
      )}
    </Link>
  );
}

function StatCard({
  title,
  value,
  subtitle,
  icon,
  tone = "blue",
  delay,
}: {
  title: string;
  value: number;
  subtitle: string;
  icon: React.ReactNode;
  tone?: "blue" | "green" | "amber" | "purple" | "cyan";
  delay?: string;
}) {
  const styles = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    amber: "bg-amber-50 text-amber-600",
    purple: "bg-purple-50 text-purple-600",
    cyan: "bg-cyan-50 text-cyan-600",
  };

  return (
    <div
      className="animate-fade-up rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg md:p-5"
      style={{
        animationDelay: delay,
      }}
    >
      <div className="flex items-center justify-between">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${styles[tone]}`}
        >
          {icon}
        </div>

        <ArrowUpRight
          size={16}
          className="text-slate-300"
        />
      </div>

      <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-slate-400">
        {title}
      </p>

      <p className="mt-1 text-2xl font-bold text-slate-900 md:text-3xl">
        {value}
      </p>

      <p className="mt-1 text-xs text-slate-500">
        {subtitle}
      </p>
    </div>
  );
}

function AnalyticsBar({
  title,
  value,
  percentage,
  type,
}: {
  title: string;
  value: number;
  percentage: number;
  type: "issued" | "draft";
}) {
  const width =
    value > 0
      ? Math.max(
          (percentage || 0),
          5
        )
      : 0;

  return (
    <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div
            className={`h-2.5 w-2.5 rounded-full ${
              type === "issued"
                ? "bg-green-500"
                : "bg-amber-400"
            }`}
          />

          <span className="text-sm font-bold text-slate-700">
            {title}
          </span>
        </div>

        <span className="text-lg font-bold text-slate-900">
          {value}
        </span>
      </div>

      <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-200">
        <div
          className={`animate-progress h-full rounded-full ${
            type === "issued"
              ? "bg-green-500"
              : "bg-amber-400"
          }`}
          style={{
            width: `${width}%`,
          }}
        />
      </div>

      <p className="mt-2 text-xs text-slate-400">
        {percentage}% of all prescriptions
      </p>
    </div>
  );
}

function MiniMetric({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-center">
      <p className="text-xl font-bold text-slate-900">
        {value}
      </p>

      <p className="mt-1 text-[11px] font-medium text-slate-400">
        {label}
      </p>
    </div>
  );
}

function InsightRow({
  icon,
  title,
  value,
  text,
  type,
}: {
  icon: React.ReactNode;
  title: string;
  value: number;
  text: string;
  type: "green" | "amber" | "blue";
}) {
  const styles = {
    green: "bg-green-50 text-green-600",
    amber: "bg-amber-50 text-amber-600",
    blue: "bg-blue-50 text-blue-600",
  };

  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 transition hover:bg-slate-50">
      <div
        className={`flex h-9 w-9 items-center justify-center rounded-lg ${styles[type]}`}
      >
        {icon}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold text-slate-800">
          {title}
        </p>

        <p className="text-xs text-slate-400">
          {text}
        </p>
      </div>

      <span className="text-lg font-bold text-slate-900">
        {value}
      </span>
    </div>
  );
}

function PrescriptionRow({
  prescription,
  index,
  onView,
  onEdit,
  onDelete,
  onIssue,
}: {
  prescription: Prescription;
  index: number;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onIssue: () => void;
}) {
  return (
    <div
      className="animate-fade-up p-4 transition-colors hover:bg-blue-50/30 md:p-5"
      style={{
        animationDelay: `${index * 45}ms`,
      }}
    >
      <div className="grid gap-4 lg:grid-cols-[1.4fr_1.2fr_1.2fr_0.8fr_auto] lg:items-center">
        {/* ID */}

        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <FileText size={19} />
          </div>

          <div className="min-w-0">
            <p className="font-bold text-slate-900">
              {prescription.id}
            </p>

            <p className="mt-0.5 text-xs text-slate-400">
              {formatDate(
                prescription.date
              )}
            </p>
          </div>
        </div>

        {/* PATIENT */}

        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Patient
          </p>

          <p className="mt-1 truncate font-semibold text-slate-800">
            {prescription.patientName}
          </p>

          {prescription.patientEmail && (
            <p className="mt-0.5 truncate text-xs text-slate-400">
              {prescription.patientEmail}
            </p>
          )}
        </div>

        {/* DIAGNOSIS */}

        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Diagnosis
          </p>

          <p className="mt-1 truncate font-semibold text-slate-800">
            {prescription.diagnosis}
          </p>

          <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
            <Pill size={12} />
            {prescription.medicines.length} medicine
            {prescription.medicines.length !==
            1
              ? "s"
              : ""}
          </div>
        </div>

        {/* STATUS */}

        <div>
          <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Status
          </p>

          <StatusBadge
            status={prescription.status}
          />
        </div>

        {/* ACTIONS */}

        <div className="flex flex-wrap items-center gap-2">
          <SmallAction
            title="View details"
            onClick={onView}
          >
            <Eye size={16} />
          </SmallAction>

          <SmallAction
            title="Edit prescription"
            onClick={onEdit}
          >
            <Edit3 size={16} />
          </SmallAction>

          {prescription.status ===
            "Draft" && (
            <SmallAction
              title="Issue prescription"
              onClick={onIssue}
              green
            >
              <Send size={16} />
            </SmallAction>
          )}

          <SmallAction
            title="Delete prescription"
            onClick={onDelete}
            danger
          >
            <Trash2 size={16} />
          </SmallAction>
        </div>
      </div>
    </div>
  );
}

function StatusBadge({
  status,
}: {
  status: PrescriptionStatus;
}) {
  if (status === "Issued") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold text-green-700">
        <CheckCircle2 size={13} />
        Issued
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700">
      <Clock3 size={13} />
      Draft
    </span>
  );
}

function SmallAction({
  children,
  title,
  onClick,
  danger = false,
  green = false,
}: {
  children: React.ReactNode;
  title: string;
  onClick: () => void;
  danger?: boolean;
  green?: boolean;
}) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-all duration-200 hover:-translate-y-0.5 ${
        danger
          ? "border-red-100 bg-white text-red-500 hover:bg-red-50"
          : green
          ? "border-green-100 bg-white text-green-600 hover:bg-green-50"
          : "border-slate-200 bg-white text-slate-500 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
      }`}
    >
      {children}
    </button>
  );
}

function EmptyState({
  hasData,
  onCreate,
  onClear,
}: {
  hasData: boolean;
  onCreate: () => void;
  onClear: () => void;
}) {
  return (
    <div className="px-6 py-20 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
        <FileText size={28} />
      </div>

      <h3 className="mt-5 text-lg font-bold text-slate-900">
        {hasData
          ? "No matching prescriptions"
          : "No prescriptions yet"}
      </h3>

      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
        {hasData
          ? "Try changing your search or status filter."
          : "Create your first prescription and it will appear here automatically."}
      </p>

      <button
        onClick={
          hasData ? onClear : onCreate
        }
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700"
      >
        {hasData ? (
          "Clear Filters"
        ) : (
          <>
            <Plus size={17} />
            Create Prescription
          </>
        )}
      </button>
    </div>
  );
}

function FutureCard({
  icon,
  title,
  text,
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
}) {
  return (
    <div className="group rounded-2xl border border-dashed border-slate-300 bg-white p-5 transition hover:border-blue-300 hover:bg-blue-50/30">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-500 transition group-hover:bg-blue-100 group-hover:text-blue-600">
          {icon}
        </div>

        <div>
          <h3 className="font-bold text-slate-800">
            {title}
          </h3>

          <p className="text-[10px] font-semibold uppercase tracking-wider text-blue-500">
            Future Ready
          </p>
        </div>
      </div>

      <p className="mt-3 text-sm leading-6 text-slate-500">
        {text}
      </p>
    </div>
  );
}

function SectionTitle({
  icon,
  title,
  subtitle,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
        {icon}
      </div>

      <div>
        <h3 className="text-sm font-bold text-slate-900">
          {title}
        </h3>

        <p className="text-xs text-slate-400">
          {subtitle}
        </p>
      </div>
    </div>
  );
}

function FormField({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-slate-700">
        {label}

        {required && (
          <span className="ml-1 text-red-500">
            *
          </span>
        )}
      </span>

      {children}
    </label>
  );
}

function DetailBox({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
      <div className="mb-2 flex items-center gap-2 text-blue-600">
        {icon}

        <p className="text-xs font-bold uppercase tracking-wider">
          {title}
        </p>
      </div>

      {children}
    </div>
  );
}

function MedicineDetail({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl bg-slate-50 p-3">
      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
        {label}
      </p>

      <p className="mt-1 text-sm font-semibold text-slate-700">
        {value}
      </p>
    </div>
  );
}