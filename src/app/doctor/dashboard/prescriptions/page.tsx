
"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";

/* =========================================================
   TYPES
========================================================= */

interface Medicine {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
}

interface Prescription {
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
  status: "Draft" | "Issued";
  doctorName: string;
}

/* =========================================================
   STORAGE KEY
========================================================= */

const STORAGE_KEY = "medicare_prescriptions";

/* =========================================================
   EMPTY MEDICINE
========================================================= */

const emptyMedicine = (): Medicine => ({
  id: `${Date.now()}-${Math.random()}`,
  name: "",
  dosage: "",
  frequency: "1-0-1",
  duration: "5 Days",
  instructions: "After food",
});

/* =========================================================
   PAGE
========================================================= */

export default function PrescriptionsPage() {
  const [doctorName, setDoctorName] = useState("Doctor");
  const [doctorEmail, setDoctorEmail] = useState("");

  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "All" | "Draft" | "Issued"
  >("All");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);

  const [selectedPrescription, setSelectedPrescription] =
    useState<Prescription | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);

  /* =========================================================
     FORM STATES
  ========================================================= */

  const [patientName, setPatientName] = useState("");
  const [patientEmail, setPatientEmail] = useState("");
  const [patientId, setPatientId] = useState("");

  const [diagnosis, setDiagnosis] = useState("");
  const [symptoms, setSymptoms] = useState("");
  const [notes, setNotes] = useState("");
  const [followUpDate, setFollowUpDate] = useState("");

  const [status, setStatus] =
    useState<"Draft" | "Issued">("Issued");

  const [medicines, setMedicines] = useState<Medicine[]>([
    emptyMedicine(),
  ]);

  /* =========================================================
     LOAD DOCTOR
  ========================================================= */

  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      const savedUser =
        localStorage.getItem("currentUser") ||
        localStorage.getItem("medicare_current_user") ||
        localStorage.getItem("user");

      if (savedUser) {
        const user = JSON.parse(savedUser);

        if (user?.name) {
          setDoctorName(user.name);
        }

        if (user?.email) {
          setDoctorEmail(user.email);
        }
      }
    } catch {
      // Ignore invalid localStorage data
    }
  }, []);

  /* =========================================================
     LOAD PRESCRIPTIONS
  ========================================================= */

  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (saved) {
        const parsed = JSON.parse(saved);

        if (Array.isArray(parsed)) {
          setPrescriptions(parsed);
        }
      }
    } catch {
      setPrescriptions([]);
    }
  }, []);

  /* =========================================================
     SAVE PRESCRIPTIONS
  ========================================================= */

  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(prescriptions)
      );
    } catch {
      // Ignore storage errors
    }
  }, [prescriptions]);

  /* =========================================================
     FILTER
  ========================================================= */

  const filteredPrescriptions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return prescriptions.filter((prescription) => {
      const matchesSearch =
        !query ||
        prescription.patientName
          .toLowerCase()
          .includes(query) ||
        prescription.patientEmail
          ?.toLowerCase()
          .includes(query) ||
        prescription.diagnosis
          .toLowerCase()
          .includes(query) ||
        prescription.id
          .toLowerCase()
          .includes(query);

      const matchesStatus =
        statusFilter === "All" ||
        prescription.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [prescriptions, searchQuery, statusFilter]);

  /* =========================================================
     STATS
  ========================================================= */

  const totalCount = prescriptions.length;

  const issuedCount = prescriptions.filter(
    (item) => item.status === "Issued"
  ).length;

  const draftCount = prescriptions.filter(
    (item) => item.status === "Draft"
  ).length;

  const today = new Date()
    .toISOString()
    .split("T")[0];

  const todayCount = prescriptions.filter(
    (item) => item.date === today
  ).length;

  /* =========================================================
     RESET FORM
  ========================================================= */

  const resetForm = () => {
    setPatientName("");
    setPatientEmail("");
    setPatientId("");
    setDiagnosis("");
    setSymptoms("");
    setNotes("");
    setFollowUpDate("");
    setStatus("Issued");
    setMedicines([emptyMedicine()]);
    setEditingId(null);
  };

  /* =========================================================
     ADD MEDICINE
  ========================================================= */

  const addMedicine = () => {
    setMedicines((previous) => [
      ...previous,
      emptyMedicine(),
    ]);
  };

  /* =========================================================
     REMOVE MEDICINE
  ========================================================= */

  const removeMedicine = (id: string) => {
    if (medicines.length === 1) return;

    setMedicines((previous) =>
      previous.filter((medicine) => medicine.id !== id)
    );
  };

  /* =========================================================
     CHANGE MEDICINE
  ========================================================= */

  const changeMedicine = (
    id: string,
    field: keyof Medicine,
    value: string
  ) => {
    setMedicines((previous) =>
      previous.map((medicine) =>
        medicine.id === id
          ? {
              ...medicine,
              [field]: value,
            }
          : medicine
      )
    );
  };

  /* =========================================================
     SAVE
  ========================================================= */

  const savePrescription = (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!patientName.trim()) {
      alert("Please enter patient name.");
      return;
    }

    if (!diagnosis.trim()) {
      alert("Please enter diagnosis.");
      return;
    }

    const validMedicines = medicines.filter(
      (medicine) => medicine.name.trim() !== ""
    );

    if (validMedicines.length === 0) {
      alert("Please add at least one medicine.");
      return;
    }

    if (editingId) {
      setPrescriptions((previous) =>
        previous.map((prescription) =>
          prescription.id === editingId
            ? {
                ...prescription,
                patientId:
                  patientId.trim() ||
                  prescription.patientId,
                patientName: patientName.trim(),
                patientEmail: patientEmail.trim(),
                diagnosis: diagnosis.trim(),
                symptoms: symptoms.trim(),
                medicines: validMedicines,
                notes: notes.trim(),
                followUpDate,
                status,
              }
            : prescription
        )
      );

      alert("Prescription updated successfully.");
    } else {
      const newPrescription: Prescription = {
        id: `RX-${Date.now()}`,
        patientId:
          patientId.trim() ||
          `PAT-${Date.now()}`,
        patientName: patientName.trim(),
        patientEmail: patientEmail.trim(),
        date: today,
        diagnosis: diagnosis.trim(),
        symptoms: symptoms.trim(),
        medicines: validMedicines,
        notes: notes.trim(),
        followUpDate,
        status,
        doctorName,
      };

      setPrescriptions((previous) => [
        newPrescription,
        ...previous,
      ]);

      alert("Prescription created successfully.");
    }

    setShowCreateModal(false);
    resetForm();
  };

  /* =========================================================
     EDIT
  ========================================================= */

  const editPrescription = (
    prescription: Prescription
  ) => {
    setEditingId(prescription.id);

    setPatientName(prescription.patientName);
    setPatientEmail(prescription.patientEmail || "");
    setPatientId(prescription.patientId);
    setDiagnosis(prescription.diagnosis);
    setSymptoms(prescription.symptoms || "");
    setNotes(prescription.notes || "");
    setFollowUpDate(prescription.followUpDate || "");
    setStatus(prescription.status);

    setMedicines(
      prescription.medicines.length
        ? prescription.medicines
        : [emptyMedicine()]
    );

    setShowCreateModal(true);
  };

  /* =========================================================
     DELETE
  ========================================================= */

  const deletePrescription = (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this prescription?"
    );

    if (!confirmed) return;

    setPrescriptions((previous) =>
      previous.filter(
        (prescription) => prescription.id !== id
      )
    );

    if (selectedPrescription?.id === id) {
      setSelectedPrescription(null);
      setShowViewModal(false);
    }
  };

  /* =========================================================
     OPEN CREATE
  ========================================================= */

  const openCreate = () => {
    resetForm();
    setShowCreateModal(true);
  };

  /* =========================================================
     LOGOUT
  ========================================================= */

  const logout = () => {
    try {
      localStorage.removeItem("currentUser");
      localStorage.removeItem("medicare_current_user");
      localStorage.removeItem("user");
    } catch {
      // Ignore storage errors
    }

    window.location.href = "/doctor/login";
  };

  /* =========================================================
     PRINT
  ========================================================= */

  const printPrescription = () => {
    window.print();
  };

  /* =========================================================
     UI
  ========================================================= */

  return (
    <div className="min-h-screen bg-gray-50 flex">

      {/* =====================================================
          SIDEBAR
      ====================================================== */}

      <aside className="hidden md:flex w-64 bg-white border-r border-gray-200 flex-col print:hidden">

        <div className="h-20 flex items-center px-6 border-b border-gray-200">

          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold text-lg">
            M
          </div>

          <div className="ml-3">
            <h1 className="font-bold text-gray-900">
              MediCare
            </h1>

            <p className="text-xs text-gray-500">
              Doctor Portal
            </p>
          </div>

        </div>

        <nav className="flex-1 p-4 space-y-2">

          <NavItem
            href="/doctor/dashboard"
            icon="🏠"
            text="Dashboard"
          />

          <NavItem
            href="/doctor/dashboard/appointments"
            icon="📅"
            text="Appointments"
          />

          <NavItem
            href="/doctor/dashboard/patients"
            icon="👥"
            text="Patients"
          />

          <NavItem
            href="/doctor/dashboard/availability"
            icon="🕐"
            text="Availability"
          />

          <Link
            href="/doctor/dashboard/prescriptions"
            className="flex items-center gap-3 px-4 py-3 rounded-lg bg-blue-50 text-blue-700 font-semibold"
          >
            <span>💊</span>
            Prescriptions
          </Link>

          <NavItem
            href="/doctor/dashboard/profile"
            icon="👤"
            text="Profile"
          />

          <NavItem
            href="/doctor/dashboard/calendar"
            icon="🗓️"
            text="Calendar"
          />

        </nav>

        <div className="p-4 border-t border-gray-200">

          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-600 hover:bg-red-50"
          >
            <span>🚪</span>
            Logout
          </button>

        </div>

      </aside>

      {/* =====================================================
          MAIN
      ====================================================== */}

      <main className="flex-1 min-w-0">

        <header className="h-20 bg-white border-b border-gray-200 flex items-center justify-between px-4 md:px-8 print:hidden">

          <div>
            <h2 className="text-xl md:text-2xl font-bold text-gray-900">
              Prescriptions
            </h2>

            <p className="text-sm text-gray-500 hidden sm:block">
              Create and manage patient prescriptions
            </p>
          </div>

          <div className="flex items-center gap-3">

            <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">
              {doctorName
                .charAt(0)
                .toUpperCase()}
            </div>

            <div className="hidden sm:block">

              <p className="text-sm font-semibold text-gray-900">
                Dr. {doctorName}
              </p>

              <p className="text-xs text-gray-500">
                {doctorEmail || "Doctor Account"}
              </p>

            </div>

          </div>

        </header>

        <div className="p-4 md:p-8 print:hidden">

          {/* =====================================================
              STATS
          ====================================================== */}

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">

            <StatCard
              title="Total Prescriptions"
              value={totalCount}
              icon="💊"
            />

            <StatCard
              title="Issued"
              value={issuedCount}
              icon="✅"
            />

            <StatCard
              title="Drafts"
              value={draftCount}
              icon="📝"
            />

            <StatCard
              title="Today"
              value={todayCount}
              icon="📅"
            />

          </div>

          {/* =====================================================
              SEARCH
          ====================================================== */}

          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm mb-6">

            <div className="flex flex-col lg:flex-row gap-3 justify-between">

              <div className="flex flex-col sm:flex-row gap-3">

                <div className="relative">

                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(event) =>
                      setSearchQuery(
                        event.target.value
                      )
                    }
                    placeholder="Search patient or diagnosis..."
                    className="w-full sm:w-80 pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />

                  <span className="absolute left-3 top-3 text-gray-400">
                    🔍
                  </span>

                </div>

                <select
                  value={statusFilter}
                  onChange={(event) =>
                    setStatusFilter(
                      event.target.value as
                        | "All"
                        | "Draft"
                        | "Issued"
                    )
                  }
                  className="px-4 py-2.5 border border-gray-300 rounded-lg text-sm"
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
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg text-sm"
              >
                ➕ Create Prescription
              </button>

            </div>

          </div>

          {/* =====================================================
              TABLE
          ====================================================== */}

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">

            {filteredPrescriptions.length === 0 ? (

              <div className="p-12 text-center">

                <div className="text-5xl mb-4">
                  💊
                </div>

                <h3 className="font-semibold text-gray-900 text-lg">
                  No prescriptions found
                </h3>

                <p className="text-sm text-gray-500 mt-1">
                  Create a prescription to get started.
                </p>

                <button
                  onClick={openCreate}
                  className="mt-5 px-5 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-semibold"
                >
                  Create Prescription
                </button>

              </div>

            ) : (

              <div className="overflow-x-auto">

                <table className="w-full text-left">

                  <thead>

                    <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase">

                      <th className="p-4">
                        Prescription
                      </th>

                      <th className="p-4">
                        Patient
                      </th>

                      <th className="p-4">
                        Date
                      </th>

                      <th className="p-4">
                        Diagnosis
                      </th>

                      <th className="p-4">
                        Medicines
                      </th>

                      <th className="p-4">
                        Status
                      </th>

                      <th className="p-4 text-right">
                        Actions
                      </th>

                    </tr>

                  </thead>

                  <tbody className="divide-y divide-gray-100">

                    {filteredPrescriptions.map(
                      (prescription) => (

                        <tr
                          key={prescription.id}
                          className="hover:bg-gray-50"
                        >

                          <td className="p-4">

                            <p className="font-bold text-blue-700">
                              {prescription.id}
                            </p>

                          </td>

                          <td className="p-4">

                            <p className="font-semibold text-gray-900">
                              {prescription.patientName}
                            </p>

                            {prescription.patientEmail && (
                              <p className="text-xs text-gray-500">
                                {prescription.patientEmail}
                              </p>
                            )}

                          </td>

                          <td className="p-4 text-sm text-gray-600">
                            {prescription.date}
                          </td>

                          <td className="p-4">

                            <p className="font-medium text-gray-900">
                              {prescription.diagnosis}
                            </p>

                            {prescription.symptoms && (
                              <p className="text-xs text-gray-500 mt-1 max-w-xs truncate">
                                {prescription.symptoms}
                              </p>
                            )}

                          </td>

                          <td className="p-4">

                            <span className="px-2.5 py-1 bg-blue-50 text-blue-700 rounded-md text-xs font-semibold">
                              {prescription.medicines.length} Medicines
                            </span>

                          </td>

                          <td className="p-4">

                            <span
                              className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                                prescription.status ===
                                "Issued"
                                  ? "bg-green-50 text-green-700"
                                  : "bg-yellow-50 text-yellow-700"
                              }`}
                            >
                              {prescription.status}
                            </span>

                          </td>

                          <td className="p-4">

                            <div className="flex justify-end gap-2">

                              <button
                                onClick={() => {
                                  setSelectedPrescription(
                                    prescription
                                  );
                                  setShowViewModal(true);
                                }}
                                className="px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg text-xs font-semibold hover:bg-blue-100"
                              >
                                View
                              </button>

                              <button
                                onClick={() =>
                                  editPrescription(
                                    prescription
                                  )
                                }
                                className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg text-xs font-semibold hover:bg-gray-200"
                              >
                                Edit
                              </button>

                              <button
                                onClick={() =>
                                  deletePrescription(
                                    prescription.id
                                  )
                                }
                                className="px-3 py-1.5 bg-red-50 text-red-600 rounded-lg text-xs font-semibold hover:bg-red-100"
                              >
                                Delete
                              </button>

                            </div>

                          </td>

                        </tr>

                      )
                    )}

                  </tbody>

                </table>

              </div>

            )}

          </div>

        </div>

      </main>

      {/* =====================================================
          CREATE / EDIT MODAL
      ====================================================== */}

      {showCreateModal && (

        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">

          <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[92vh] overflow-y-auto">

            <div className="sticky top-0 bg-white border-b p-5 flex justify-between items-center">

              <div>

                <h3 className="text-xl font-bold text-gray-900">
                  {editingId
                    ? "Edit Prescription"
                    : "Create Prescription"}
                </h3>

                <p className="text-xs text-gray-500 mt-1">
                  Add complete patient and medication details.
                </p>

              </div>

              <button
                onClick={() => {
                  setShowCreateModal(false);
                  resetForm();
                }}
                className="text-gray-400 hover:text-gray-700 text-xl"
              >
                ✕
              </button>

            </div>

            <form
              onSubmit={savePrescription}
              className="p-6 space-y-5"
            >

              {/* PATIENT */}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                <div>

                  <label className="label">
                    Patient Name *
                  </label>

                  <input
                    required
                    value={patientName}
                    onChange={(event) =>
                      setPatientName(
                        event.target.value
                      )
                    }
                    placeholder="Enter patient name"
                    className="input"
                  />

                </div>

                <div>

                  <label className="label">
                    Patient ID
                  </label>

                  <input
                    value={patientId}
                    onChange={(event) =>
                      setPatientId(
                        event.target.value
                      )
                    }
                    placeholder="Patient ID"
                    className="input"
                  />

                </div>

                <div>

                  <label className="label">
                    Patient Email
                  </label>

                  <input
                    type="email"
                    value={patientEmail}
                    onChange={(event) =>
                      setPatientEmail(
                        event.target.value
                      )
                    }
                    placeholder="patient@email.com"
                    className="input"
                  />

                </div>

              </div>

              {/* DIAGNOSIS */}

              <div>

                <label className="label">
                  Diagnosis / Condition *
                </label>

                <input
                  required
                  value={diagnosis}
                  onChange={(event) =>
                    setDiagnosis(
                      event.target.value
                    )
                  }
                  placeholder="e.g. Viral Fever, Hypertension"
                  className="input"
                />

              </div>

              {/* SYMPTOMS */}

              <div>

                <label className="label">
                  Symptoms / Observations
                </label>

                <textarea
                  rows={3}
                  value={symptoms}
                  onChange={(event) =>
                    setSymptoms(
                      event.target.value
                    )
                  }
                  placeholder="Enter symptoms or examination observations..."
                  className="input"
                />

              </div>

              {/* MEDICINES */}

              <div className="border-t pt-5">

                <div className="flex justify-between items-center mb-3">

                  <div>
                    <h4 className="font-bold text-gray-900">
                      Medicines
                    </h4>

                    <p className="text-xs text-gray-500">
                      Add prescribed medicines.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={addMedicine}
                    className="text-sm font-semibold text-blue-600"
                  >
                    + Add Medicine
                  </button>

                </div>

                <div className="space-y-3">

                  {medicines.map(
                    (medicine, index) => (

                      <div
                        key={medicine.id}
                        className="border border-gray-200 bg-gray-50 rounded-xl p-4"
                      >

                        <div className="flex justify-between mb-3">

                          <span className="text-xs font-bold text-gray-500">
                            Medicine #{index + 1}
                          </span>

                          {medicines.length > 1 && (

                            <button
                              type="button"
                              onClick={() =>
                                removeMedicine(
                                  medicine.id
                                )
                              }
                              className="text-xs text-red-600 font-semibold"
                            >
                              Remove
                            </button>

                          )}

                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">

                          <MedicineInput
                            label="Medicine"
                            placeholder="Paracetamol"
                            value={medicine.name}
                            onChange={(value) =>
                              changeMedicine(
                                medicine.id,
                                "name",
                                value
                              )
                            }
                          />

                          <MedicineInput
                            label="Dosage"
                            placeholder="650mg"
                            value={medicine.dosage}
                            onChange={(value) =>
                              changeMedicine(
                                medicine.id,
                                "dosage",
                                value
                              )
                            }
                          />

                          <MedicineInput
                            label="Frequency"
                            placeholder="1-0-1"
                            value={medicine.frequency}
                            onChange={(value) =>
                              changeMedicine(
                                medicine.id,
                                "frequency",
                                value
                              )
                            }
                          />

                          <MedicineInput
                            label="Duration"
                            placeholder="5 Days"
                            value={medicine.duration}
                            onChange={(value) =>
                              changeMedicine(
                                medicine.id,
                                "duration",
                                value
                              )
                            }
                          />

                          <MedicineInput
                            label="Instructions"
                            placeholder="After food"
                            value={
                              medicine.instructions
                            }
                            onChange={(value) =>
                              changeMedicine(
                                medicine.id,
                                "instructions",
                                value
                              )
                            }
                          />

                        </div>

                      </div>

                    )
                  )}

                </div>

              </div>

              {/* FOLLOW UP + STATUS */}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                <div>

                  <label className="label">
                    Follow-up Date
                  </label>

                  <input
                    type="date"
                    value={followUpDate}
                    onChange={(event) =>
                      setFollowUpDate(
                        event.target.value
                      )
                    }
                    className="input"
                  />

                </div>

                <div>

                  <label className="label">
                    Status
                  </label>

                  <select
                    value={status}
                    onChange={(event) =>
                      setStatus(
                        event.target.value as
                          | "Draft"
                          | "Issued"
                      )
                    }
                    className="input"
                  >

                    <option value="Issued">
                      Issued
                    </option>

                    <option value="Draft">
                      Draft
                    </option>

                  </select>

                </div>

              </div>

              {/* NOTES */}

              <div>

                <label className="label">
                  Doctor Advice / Notes
                </label>

                <textarea
                  rows={4}
                  value={notes}
                  onChange={(event) =>
                    setNotes(
                      event.target.value
                    )
                  }
                  placeholder="Diet, rest, precautions, lifestyle advice..."
                  className="input"
                />

              </div>

              {/* BUTTONS */}

              <div className="border-t pt-4 flex justify-end gap-3">

                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false);
                    resetForm();
                  }}
                  className="px-5 py-2.5 border rounded-lg text-sm font-semibold text-gray-600"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="px-5 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700"
                >
                  {editingId
                    ? "Update Prescription"
                    : "Save Prescription"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

      {/* =====================================================
          VIEW MODAL
      ====================================================== */}

      {showViewModal &&
        selectedPrescription && (

          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">

            <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[94vh] overflow-y-auto">

              {/* TOP BAR */}

              <div className="p-5 border-b flex justify-between items-center print:hidden">

                <div>

                  <h3 className="text-lg font-bold">
                    Prescription Preview
                  </h3>

                  <p className="text-xs text-gray-500">
                    {selectedPrescription.id}
                  </p>

                </div>

                <div className="flex gap-2">

                  <button
                    onClick={printPrescription}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-semibold"
                  >
                    🖨️ Print / Save PDF
                  </button>

                  <button
                    onClick={() => {
                      setShowViewModal(false);
                      setSelectedPrescription(null);
                    }}
                    className="px-3 py-2 text-gray-500 font-bold"
                  >
                    ✕
                  </button>

                </div>

              </div>

              {/* PRESCRIPTION */}

              <div
                id="prescription-print-area"
                className="p-8 bg-white"
              >

                {/* HEADER */}

                <div className="flex justify-between border-b-2 border-blue-600 pb-5">

                  <div>

                    <h1 className="text-2xl font-bold text-blue-700">
                      MediCare Clinic
                    </h1>

                    <h2 className="text-lg font-bold text-gray-900 mt-1">
                      Dr. {selectedPrescription.doctorName}
                    </h2>

                    <p className="text-xs text-gray-500">
                      General Medicine
                    </p>

                    <p className="text-xs text-gray-500">
                      Registration No: MED-894729
                    </p>

                  </div>

                  <div className="text-right">

                    <p className="font-bold text-gray-800">
                      PRESCRIPTION
                    </p>

                    <p className="text-xs text-gray-500 mt-1">
                      Rx ID: {selectedPrescription.id}
                    </p>

                    <p className="text-xs text-gray-500">
                      Date: {selectedPrescription.date}
                    </p>

                  </div>

                </div>

                {/* PATIENT */}

                <div className="mt-6 bg-gray-50 border rounded-xl p-4">

                  <h4 className="text-xs font-bold text-gray-500 uppercase mb-3">
                    Patient Information
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                    <Info
                      label="Patient Name"
                      value={
                        selectedPrescription.patientName
                      }
                    />

                    <Info
                      label="Patient ID"
                      value={
                        selectedPrescription.patientId
                      }
                    />

                    <Info
                      label="Email"
                      value={
                        selectedPrescription.patientEmail ||
                        "-"
                      }
                    />

                  </div>

                </div>

                {/* DIAGNOSIS */}

                <div className="mt-6">

                  <div className="flex items-center gap-3">

                    <span className="text-3xl font-serif italic font-bold text-blue-700">
                      Rx
                    </span>

                    <div className="h-px bg-gray-200 flex-1"></div>

                  </div>

                  <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-5">

                    <Info
                      label="Diagnosis"
                      value={
                        selectedPrescription.diagnosis
                      }
                    />

                    <Info
                      label="Symptoms / Observations"
                      value={
                        selectedPrescription.symptoms ||
                        "-"
                      }
                    />

                  </div>

                </div>

                {/* MEDICINES */}

                <div className="mt-7">

                  <h4 className="font-bold text-gray-900 mb-3">
                    Medicines
                  </h4>

                  <div className="border rounded-xl overflow-hidden">

                    <table className="w-full text-left text-xs">

                      <thead>

                        <tr className="bg-gray-50 border-b">

                          <th className="p-3">
                            #
                          </th>

                          <th className="p-3">
                            Medicine
                          </th>

                          <th className="p-3">
                            Dosage
                          </th>

                          <th className="p-3">
                            Frequency
                          </th>

                          <th className="p-3">
                            Duration
                          </th>

                          <th className="p-3">
                            Instructions
                          </th>

                        </tr>

                      </thead>

                      <tbody className="divide-y">

                        {selectedPrescription.medicines.map(
                          (medicine, index) => (

                            <tr key={medicine.id}>

                              <td className="p-3">
                                {index + 1}
                              </td>

                              <td className="p-3 font-bold">
                                {medicine.name}
                              </td>

                              <td className="p-3">
                                {medicine.dosage || "-"}
                              </td>

                              <td className="p-3">
                                {medicine.frequency || "-"}
                              </td>

                              <td className="p-3">
                                {medicine.duration || "-"}
                              </td>

                              <td className="p-3">
                                {medicine.instructions || "-"}
                              </td>

                            </tr>

                          )
                        )}

                      </tbody>

                    </table>

                  </div>

                </div>

                {/* FOLLOW UP */}

                {selectedPrescription.followUpDate && (

                  <div className="mt-6 bg-blue-50 border border-blue-100 rounded-xl p-4">

                    <p className="text-xs font-bold text-blue-700">
                      FOLLOW-UP
                    </p>

                    <p className="text-sm font-semibold mt-1">
                      Next follow-up:
                      {" "}
                      {selectedPrescription.followUpDate}
                    </p>

                  </div>

                )}

                {/* NOTES */}

                {selectedPrescription.notes && (

                  <div className="mt-6 border-t pt-4">

                    <h4 className="text-xs font-bold">
                      Doctor&apos;s Advice
                    </h4>

                    <p className="text-sm text-gray-600 mt-2 whitespace-pre-wrap">
                      {selectedPrescription.notes}
                    </p>

                  </div>

                )}

                {/* SIGNATURE */}

                <div className="mt-14 flex justify-end">

                  <div className="text-center">

                    <div className="w-40 border-b border-gray-400 mb-2"></div>

                    <p className="text-xs font-bold">
                      Dr.{" "}
                      {selectedPrescription.doctorName}
                    </p>

                    <p className="text-xs text-gray-500">
                      Doctor Signature
                    </p>

                  </div>

                </div>

                <div className="mt-8 pt-4 border-t text-center">

                  <p className="text-[10px] text-gray-400">
                    Generated through MediCare Doctor Portal
                  </p>

                </div>

              </div>

            </div>

          </div>
        )}

      {/* =====================================================
          PRINT STYLE
      ====================================================== */}

      <style jsx global>{`
        .label {
          display: block;
          font-size: 12px;
          font-weight: 600;
          color: #374151;
          margin-bottom: 6px;
        }

        .input {
          width: 100%;
          padding: 10px 12px;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          font-size: 14px;
          outline: none;
        }

        .input:focus {
          border-color: #2563eb;
          box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.15);
        }

        @media print {
          body {
            background: white !important;
          }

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
            padding: 20px;
          }

          @page {
            size: A4;
            margin: 10mm;
          }
        }
      `}</style>

    </div>
  );
}

/* =========================================================
   NAV ITEM
========================================================= */

function NavItem({
  href,
  icon,
  text,
}: {
  href: string;
  icon: string;
  text: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-600 hover:bg-blue-50 hover:text-blue-700"
    >
      <span>{icon}</span>
      {text}
    </Link>
  );
}

/* =========================================================
   STAT CARD
========================================================= */

function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: number;
  icon: string;
}) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">

      <div className="flex justify-between items-center">

        <div>

          <p className="text-xs font-semibold text-gray-500 uppercase">
            {title}
          </p>

          <p className="text-2xl font-bold text-gray-900 mt-2">
            {value}
          </p>

        </div>

        <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center text-xl">
          {icon}
        </div>

      </div>

    </div>
  );
}

/* =========================================================
   MEDICINE INPUT
========================================================= */

function MedicineInput({
  label,
  placeholder,
  value,
  onChange,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>

      <label className="block text-[11px] font-semibold text-gray-600 mb-1">
        {label}
      </label>

      <input
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(event) =>
          onChange(event.target.value)
        }
        className="w-full p-2 border border-gray-300 rounded-md text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
      />

    </div>
  );
}

/* =========================================================
   INFO
========================================================= */

function Info({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>

      <p className="text-xs text-gray-500">
        {label}
      </p>

      <p className="text-sm font-semibold text-gray-900 mt-1 break-words">
        {value}
      </p>

    </div>
  );
}