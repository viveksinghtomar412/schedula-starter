"use client";

import React, { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAuth } from "../../../../Context/AuthContext";
import { useAppointments } from "../../../../Context/AppointmentContext";

interface PatientProfile {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: string;

  bloodGroup: string;
  height: string;
  weight: string;

  medicalConditions: string;
  allergies: string;
  currentMedications: string;

  insuranceProvider: string;
  insurancePolicyNumber: string;
  insuranceExpiry: string;

  emergencyName: string;
  emergencyRelationship: string;
  emergencyPhone: string;
  emergencyEmail: string;

  address: string;
  city: string;
  state: string;
  pincode: string;
}

interface FormErrors {
  [key: string]: string;
}

const emptyProfile: PatientProfile = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  dateOfBirth: "",
  gender: "",

  bloodGroup: "",
  height: "",
  weight: "",

  medicalConditions: "",
  allergies: "",
  currentMedications: "",

  insuranceProvider: "",
  insurancePolicyNumber: "",
  insuranceExpiry: "",

  emergencyName: "",
  emergencyRelationship: "",
  emergencyPhone: "",
  emergencyEmail: "",

  address: "",
  city: "",
  state: "",
  pincode: "",
};

const normalizeValue = (value: unknown): string => {
  if (value === null || value === undefined) return "";
  return String(value);
};

const getStoredProfile = (userId: string): Partial<PatientProfile> => {
  try {
    const stored = localStorage.getItem(
      `medicare_patient_profile_${userId}`
    );

    if (!stored) return {};

    const parsed = JSON.parse(stored);

    if (!parsed || typeof parsed !== "object") return {};

    return parsed;
  } catch {
    return {};
  }
};

const getInitialUserData = (currentUser: any): Partial<PatientProfile> => {
  if (!currentUser) return {};

  const fullName =
    currentUser.name ||
    currentUser.fullName ||
    currentUser.displayName ||
    "";

  const nameParts = String(fullName).trim().split(/\s+/);

  return {
    firstName:
      currentUser.firstName ||
      (nameParts.length > 0 ? nameParts[0] : "") ||
      "",

    lastName:
      currentUser.lastName ||
      (nameParts.length > 1 ? nameParts.slice(1).join(" ") : "") ||
      "",

    email:
      currentUser.email ||
      currentUser.emailAddress ||
      "",

    phone:
      currentUser.phone ||
      currentUser.mobile ||
      currentUser.phoneNumber ||
      "",
  };
};

function SectionIcon({ type }: { type: string }) {
  const common =
    "w-5 h-5 text-blue-600";

  if (type === "personal") {
    return (
      <svg
        className={common}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M15 19a6 6 0 00-12 0m6-8a4 4 0 100-8 4 4 0 000 8zm5-6h5m-2.5-2.5v5"
        />
      </svg>
    );
  }

  if (type === "physical") {
    return (
      <svg
        className={common}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 3v18M8 7h8M8 17h8M5 12h14"
        />
      </svg>
    );
  }

  if (type === "medical") {
    return (
      <svg
        className={common}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 21s8-4.5 8-11V5l-8-3-8 3v5c0 6.5 8 11 8 11z"
        />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9 12h6m-3-3v6"
        />
      </svg>
    );
  }

  if (type === "insurance") {
    return (
      <svg
        className={common}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        viewBox="0 0 24 24"
      >
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path strokeLinecap="round" d="M7 10h10M7 14h6" />
      </svg>
    );
  }

  if (type === "emergency") {
    return (
      <svg
        className={common}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M18 20a3 3 0 003-3V9a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3"
        />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M8 6V4a4 4 0 018 0v2M8 13h8"
        />
      </svg>
    );
  }

  return (
    <svg
      className={common}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 21s7-5.5 7-12V5l-7-3-7 3v4c0 6.5 7 12 7 12z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M8 11h8M12 7v8"
      />
    </svg>
  );
}

function Field({
  label,
  value,
  onChange,
  error,
  disabled,
  type = "text",
  placeholder,
  required = false,
  colSpan = "",
  autoComplete,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled: boolean;
  type?: string;
  placeholder?: string;
  required?: boolean;
  colSpan?: string;
  autoComplete?: string;
}) {
  return (
    <div className={colSpan}>
      <label className="mb-1.5 block text-xs font-semibold text-slate-700">
        {label}
        {required && <span className="ml-1 text-blue-600">*</span>}
      </label>

      <input
        type={type}
        value={value}
        disabled={disabled}
        placeholder={placeholder}
        autoComplete={autoComplete}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full rounded-xl border bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 disabled:cursor-not-allowed disabled:bg-slate-50 ${
          error
            ? "border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-100"
            : "border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        }`}
      />

      {error && (
        <p className="mt-1 text-[11px] font-medium text-red-600">{error}</p>
      )}
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
  disabled,
  error,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
  disabled: boolean;
  error?: string;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-semibold text-slate-700">
        {label}
      </label>

      <select
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full rounded-xl border bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition disabled:cursor-not-allowed disabled:bg-slate-50 ${
          error
            ? "border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-100"
            : "border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        }`}
      >
        <option value="">Select</option>

        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>

      {error && (
        <p className="mt-1 text-[11px] font-medium text-red-600">{error}</p>
      )}
    </div>
  );
}

function TextAreaField({
  label,
  value,
  onChange,
  disabled,
  placeholder,
  colSpan = "",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
  placeholder?: string;
  colSpan?: string;
}) {
  return (
    <div className={colSpan}>
      <label className="mb-1.5 block text-xs font-semibold text-slate-700">
        {label}
      </label>

      <textarea
        value={value}
        disabled={disabled}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        rows={3}
        className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-50"
      />
    </div>
  );
}

export default function PatientProfilePage() {
  const { currentUser, userId } = useAuth() as any;
  const { appointments } = useAppointments();

  const patientId = normalizeValue(
    currentUser?.id || userId || "patient_001"
  );

  const [profile, setProfile] =
    useState<PatientProfile>(emptyProfile);

  const [originalProfile, setOriginalProfile] =
    useState<PatientProfile>(emptyProfile);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [errors, setErrors] = useState<FormErrors>({});
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const [testReportsCount, setTestReportsCount] = useState(0);

  useEffect(() => {
    let mounted = true;

    const loadProfile = () => {
      const storedProfile = getStoredProfile(patientId);
      const userData = getInitialUserData(currentUser);

      const mergedProfile: PatientProfile = {
        ...emptyProfile,
        ...userData,
        ...storedProfile,
      };

      if (!mounted) return;

      setProfile(mergedProfile);
      setOriginalProfile(mergedProfile);

      try {
        const reports = localStorage.getItem(
          `medicare_test_reports_${patientId}`
        );

        if (reports) {
          const parsedReports = JSON.parse(reports);

          if (Array.isArray(parsedReports)) {
            setTestReportsCount(parsedReports.length);
          } else {
            setTestReportsCount(0);
          }
        }
      } catch {
        setTestReportsCount(0);
      }

      setIsLoading(false);
    };

    const timer = window.setTimeout(loadProfile, 300);

    return () => {
      mounted = false;
      window.clearTimeout(timer);
    };
  }, [patientId, currentUser]);

  const updateField = (
    field: keyof PatientProfile,
    value: string
  ) => {
    setProfile((previous) => ({
      ...previous,
      [field]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [field]: "",
    }));

    setSuccessMessage("");
    setErrorMessage("");
  };

  const fullName = useMemo(() => {
    const name = `${profile.firstName} ${profile.lastName}`.trim();

    return name || "Patient";
  }, [profile.firstName, profile.lastName]);

  const initials = useMemo(() => {
    const first = profile.firstName?.charAt(0) || "";
    const last = profile.lastName?.charAt(0) || "";

    const result = `${first}${last}`.toUpperCase();

    return result || "P";
  }, [profile.firstName, profile.lastName]);

  const completion = useMemo(() => {
    const fields: Array<keyof PatientProfile> = [
      "firstName",
      "lastName",
      "email",
      "phone",
      "dateOfBirth",
      "gender",
      "bloodGroup",
      "height",
      "weight",
      "medicalConditions",
      "allergies",
      "currentMedications",
      "insuranceProvider",
      "emergencyName",
      "emergencyPhone",
      "address",
      "city",
      "state",
      "pincode",
    ];

    const completedFields = fields.filter(
      (field) => profile[field].trim() !== ""
    ).length;

    return Math.round((completedFields / fields.length) * 100);
  }, [profile]);

  const patientAppointments = useMemo(() => {
    if (!Array.isArray(appointments)) return [];

    return appointments.filter((appointment: any) => {
      const appointmentPatientId = normalizeValue(
        appointment?.patientId ||
          appointment?.userId ||
          appointment?.patient?.id
      );

      return (
        appointmentPatientId &&
        appointmentPatientId.toLowerCase() === patientId.toLowerCase()
      );
    });
  }, [appointments, patientId]);

  const completedAppointments = useMemo(() => {
    return patientAppointments.filter(
      (appointment: any) =>
        String(appointment?.status || "").toLowerCase() ===
        "completed"
    ).length;
  }, [patientAppointments]);

  const totalPrescriptions = useMemo(() => {
    return patientAppointments.filter(
      (appointment: any) => !!appointment?.prescription
    ).length;
  }, [patientAppointments]);

  const hasChanges =
    JSON.stringify(profile) !== JSON.stringify(originalProfile);

  const validate = () => {
    const nextErrors: FormErrors = {};

    if (!profile.firstName.trim()) {
      nextErrors.firstName = "First name is required.";
    }

    if (!profile.lastName.trim()) {
      nextErrors.lastName = "Last name is required.";
    }

    if (!profile.email.trim()) {
      nextErrors.email = "Email is required.";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email.trim())
    ) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (profile.phone.trim()) {
      const phoneDigits = profile.phone.replace(/\D/g, "");

      if (phoneDigits.length < 10) {
        nextErrors.phone = "Enter a valid phone number.";
      }
    }

    if (profile.pincode.trim()) {
      if (!/^\d{6}$/.test(profile.pincode.trim())) {
        nextErrors.pincode = "Pincode must contain 6 digits.";
      }
    }

    if (profile.emergencyEmail.trim()) {
      if (
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
          profile.emergencyEmail.trim()
        )
      ) {
        nextErrors.emergencyEmail =
          "Enter a valid emergency email.";
      }
    }

    if (profile.height.trim()) {
      const height = Number(profile.height);

      if (Number.isNaN(height) || height <= 0) {
        nextErrors.height = "Enter a valid height.";
      }
    }

    if (profile.weight.trim()) {
      const weight = Number(profile.weight);

      if (Number.isNaN(weight) || weight <= 0) {
        nextErrors.weight = "Enter a valid weight.";
      }
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();

    setSuccessMessage("");
    setErrorMessage("");

    const isValid = validate();

    if (!isValid) {
      const firstError = document.querySelector(
        ".text-red-600"
      );

      firstError?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });

      return;
    }

    if (!hasChanges) {
      setIsEditing(false);
      return;
    }

    try {
      setIsSaving(true);

      await new Promise((resolve) =>
        window.setTimeout(resolve, 650)
      );

      localStorage.setItem(
        `medicare_patient_profile_${patientId}`,
        JSON.stringify(profile)
      );

      setOriginalProfile(profile);
      setIsEditing(false);
      setSuccessMessage("Profile updated successfully.");

      window.dispatchEvent(
        new CustomEvent("medicare-profile-updated", {
          detail: {
            patientId,
            profile,
          },
        })
      );
    } catch {
      setErrorMessage(
        "Unable to save your profile. Please try again."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setProfile(originalProfile);
    setErrors({});
    setSuccessMessage("");
    setErrorMessage("");
    setIsEditing(false);
  };

  const startEditing = () => {
    setSuccessMessage("");
    setErrorMessage("");
    setErrors({});
    setIsEditing(true);
  };

  const inputDisabled = !isEditing || isSaving;

  if (isLoading) {
    return (
      <main className="min-h-screen bg-slate-50 p-4 md:p-5">
        <div className="mx-auto max-w-7xl animate-pulse">
          <div className="mb-4 h-20 rounded-2xl bg-white shadow-sm" />

          <div className="grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
            <div className="h-[560px] rounded-2xl bg-white shadow-sm" />

            <div className="space-y-4">
              <div className="h-56 rounded-2xl bg-white shadow-sm" />
              <div className="h-56 rounded-2xl bg-white shadow-sm" />
              <div className="h-56 rounded-2xl bg-white shadow-sm" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-3 py-4 sm:px-4 md:px-5">
      <div className="mx-auto max-w-7xl">
        {/* HEADER */}
        <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-1 flex items-center gap-2 text-xs text-slate-500">
              <Link
                href="/patient/dashboard"
                className="transition hover:text-blue-600"
              >
                Dashboard
              </Link>

              <span>/</span>

              <span className="font-medium text-blue-600">
                My Profile
              </span>
            </div>

            <h1 className="text-xl font-bold text-slate-900 md:text-2xl">
              My Profile
            </h1>

            <p className="mt-0.5 text-xs text-slate-500">
              Manage your personal and medical information securely.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {isEditing ? (
              <>
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={isSaving}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  form="patient-profile-form"
                  disabled={isSaving || !hasChanges}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSaving ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <svg
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M5 12l4 4L19 6"
                        />
                      </svg>
                      Save Changes
                    </>
                  )}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={startEditing}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
              >
                <svg
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 20h9"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M16.5 3.5a2.12 2.12 0 013 3L8 18l-4 1 1-4L16.5 3.5z"
                  />
                </svg>
                Edit Profile
              </button>
            )}
          </div>
        </div>

        {/* ALERTS */}
        {successMessage && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm font-medium text-blue-700">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-white">
              ✓
            </span>
            {successMessage}
          </div>
        )}

        {errorMessage && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-red-600 text-white">
              !
            </span>
            {errorMessage}
          </div>
        )}

        {/* SUMMARY CARDS */}
        <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  Profile
                </p>
                <p className="mt-1 text-xl font-bold text-blue-600">
                  {completion}%
                </p>
              </div>

              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                ✓
              </div>
            </div>

            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-blue-600 transition-all"
                style={{ width: `${completion}%` }}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  Prescriptions
                </p>

                <p className="mt-1 text-xl font-bold text-slate-900">
                  {totalPrescriptions}
                </p>
              </div>

              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                Rx
              </div>
            </div>

            <p className="mt-2 text-[11px] text-slate-500">
              Available prescriptions
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  Completed
                </p>

                <p className="mt-1 text-xl font-bold text-slate-900">
                  {completedAppointments}
                </p>
              </div>

              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                ✓
              </div>
            </div>

            <p className="mt-2 text-[11px] text-slate-500">
              Completed appointments
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  Test Reports
                </p>

                <p className="mt-1 text-xl font-bold text-slate-900">
                  {testReportsCount}
                </p>
              </div>

              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                +
              </div>
            </div>

            <p className="mt-2 text-[11px] text-slate-500">
              Uploaded medical reports
            </p>
          </div>
        </div>

        <form id="patient-profile-form" onSubmit={handleSave}>
          <div className="grid items-start gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
            {/* LEFT PROFILE CARD */}
            <aside className="lg:sticky lg:top-4">
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="h-2 bg-blue-600" />

                <div className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-xl font-bold text-white shadow-sm">
                      {initials}
                    </div>

                    <div className="min-w-0">
                      <h2 className="truncate text-lg font-bold text-slate-900">
                        {fullName}
                      </h2>

                      <p className="truncate text-xs text-slate-500">
                        {profile.email || "Add your email"}
                      </p>

                      <div className="mt-1 inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                        Patient
                      </div>
                    </div>
                  </div>

                  {/* COMPLETION */}
                  <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50 p-3">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-semibold text-blue-900">
                        Profile completion
                      </span>

                      <span className="text-xs font-bold text-blue-700">
                        {completion}%
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-white">
                      <div
                        className="h-full rounded-full bg-blue-600 transition-all"
                        style={{ width: `${completion}%` }}
                      />
                    </div>

                    <p className="mt-2 text-[11px] leading-4 text-blue-700">
                      Keep your profile updated for better healthcare
                      experience.
                    </p>
                  </div>

                  {/* QUICK MEDICAL SUMMARY */}
                  <div className="mt-4">
                    <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                      Medical Summary
                    </h3>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-xl border border-slate-200 p-2.5">
                        <p className="text-[10px] text-slate-500">
                          Blood Group
                        </p>

                        <p className="mt-0.5 text-sm font-bold text-slate-900">
                          {profile.bloodGroup || "—"}
                        </p>
                      </div>

                      <div className="rounded-xl border border-slate-200 p-2.5">
                        <p className="text-[10px] text-slate-500">
                          Gender
                        </p>

                        <p className="mt-0.5 truncate text-sm font-bold text-slate-900">
                          {profile.gender || "—"}
                        </p>
                      </div>

                      <div className="rounded-xl border border-slate-200 p-2.5">
                        <p className="text-[10px] text-slate-500">
                          Height
                        </p>

                        <p className="mt-0.5 text-sm font-bold text-slate-900">
                          {profile.height
                            ? `${profile.height} cm`
                            : "—"}
                        </p>
                      </div>

                      <div className="rounded-xl border border-slate-200 p-2.5">
                        <p className="text-[10px] text-slate-500">
                          Weight
                        </p>

                        <p className="mt-0.5 text-sm font-bold text-slate-900">
                          {profile.weight
                            ? `${profile.weight} kg`
                            : "—"}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* QUICK LINKS */}
                  <div className="mt-4 border-t border-slate-100 pt-4">
                    <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                      Quick Access
                    </h3>

                    <div className="space-y-1.5">
                      <Link
                        href="/patient/dashboard/appointments"
                        className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
                      >
                        <span>My Appointments</span>
                        <span>→</span>
                      </Link>

                      <Link
                        href="/patient/dashboard/prescriptions"
                        className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
                      >
                        <span>Prescriptions</span>
                        <span>→</span>
                      </Link>

                      <Link
                        href="/patient/dashboard/find-doctor"
                        className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
                      >
                        <span>Find a Doctor</span>
                        <span>→</span>
                      </Link>
                    </div>
                  </div>

                  {/* PRIVACY */}
                  <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <div className="flex gap-2">
                      <svg
                        className="mt-0.5 h-4 w-4 shrink-0 text-blue-600"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M9 12l2 2 4-4"
                        />
                      </svg>

                      <p className="text-[10px] leading-4 text-slate-500">
                        Your profile information is stored locally in
                        your MediCare portal.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </aside>

            {/* RIGHT CONTENT */}
            <section className="min-w-0 space-y-4">
              {/* PERSONAL */}
              <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50">
                      <SectionIcon type="personal" />
                    </div>

                    <div>
                      <h2 className="text-sm font-bold text-slate-900">
                        Personal Information
                      </h2>

                      <p className="text-[10px] text-slate-500">
                        Basic information about you
                      </p>
                    </div>
                  </div>

                  <span className="hidden rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-semibold text-blue-700 sm:block">
                    Required
                  </span>
                </div>

                <div className="grid gap-3 p-4 md:grid-cols-2 xl:grid-cols-3">
                  <Field
                    label="First Name"
                    value={profile.firstName}
                    onChange={(value) =>
                      updateField("firstName", value)
                    }
                    disabled={inputDisabled}
                    placeholder="Enter first name"
                    required
                    error={errors.firstName}
                    autoComplete="given-name"
                  />

                  <Field
                    label="Last Name"
                    value={profile.lastName}
                    onChange={(value) =>
                      updateField("lastName", value)
                    }
                    disabled={inputDisabled}
                    placeholder="Enter last name"
                    required
                    error={errors.lastName}
                    autoComplete="family-name"
                  />

                  <Field
                    label="Email Address"
                    value={profile.email}
                    onChange={(value) => updateField("email", value)}
                    disabled={inputDisabled}
                    type="email"
                    placeholder="you@example.com"
                    required
                    error={errors.email}
                    autoComplete="email"
                  />

                  <Field
                    label="Phone Number"
                    value={profile.phone}
                    onChange={(value) => updateField("phone", value)}
                    disabled={inputDisabled}
                    type="tel"
                    placeholder="10 digit mobile number"
                    error={errors.phone}
                    autoComplete="tel"
                  />

                  <Field
                    label="Date of Birth"
                    value={profile.dateOfBirth}
                    onChange={(value) =>
                      updateField("dateOfBirth", value)
                    }
                    disabled={inputDisabled}
                    type="date"
                  />

                  <SelectField
                    label="Gender"
                    value={profile.gender}
                    onChange={(value) => updateField("gender", value)}
                    disabled={inputDisabled}
                    options={["Male", "Female", "Other", "Prefer not to say"]}
                  />
                </div>
              </div>

              {/* PHYSICAL */}
              <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex items-center gap-2.5 border-b border-slate-100 px-4 py-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50">
                    <SectionIcon type="physical" />
                  </div>

                  <div>
                    <h2 className="text-sm font-bold text-slate-900">
                      Physical Details
                    </h2>

                    <p className="text-[10px] text-slate-500">
                      Basic physical information
                    </p>
                  </div>
                </div>

                <div className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
                  <SelectField
                    label="Blood Group"
                    value={profile.bloodGroup}
                    onChange={(value) =>
                      updateField("bloodGroup", value)
                    }
                    disabled={inputDisabled}
                    options={[
                      "A+",
                      "A-",
                      "B+",
                      "B-",
                      "AB+",
                      "AB-",
                      "O+",
                      "O-",
                    ]}
                  />

                  <Field
                    label="Height (cm)"
                    value={profile.height}
                    onChange={(value) =>
                      updateField("height", value)
                    }
                    disabled={inputDisabled}
                    type="number"
                    placeholder="e.g. 175"
                    error={errors.height}
                  />

                  <Field
                    label="Weight (kg)"
                    value={profile.weight}
                    onChange={(value) =>
                      updateField("weight", value)
                    }
                    disabled={inputDisabled}
                    type="number"
                    placeholder="e.g. 70"
                    error={errors.weight}
                  />

                  <div className="rounded-xl border border-blue-100 bg-blue-50 px-3 py-2.5">
                    <p className="text-[10px] font-semibold text-blue-700">
                      Health Details
                    </p>

                    <p className="mt-1 text-xs leading-4 text-blue-900">
                      Keep your physical information updated for
                      better records.
                    </p>
                  </div>
                </div>
              </div>

              {/* MEDICAL */}
              <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex items-center gap-2.5 border-b border-slate-100 px-4 py-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50">
                    <SectionIcon type="medical" />
                  </div>

                  <div>
                    <h2 className="text-sm font-bold text-slate-900">
                      Medical Information
                    </h2>

                    <p className="text-[10px] text-slate-500">
                      Help doctors understand your medical history
                    </p>
                  </div>
                </div>

                <div className="grid gap-3 p-4 lg:grid-cols-2">
                  <TextAreaField
                    label="Medical Conditions"
                    value={profile.medicalConditions}
                    onChange={(value) =>
                      updateField("medicalConditions", value)
                    }
                    disabled={inputDisabled}
                    placeholder="e.g. Diabetes, Asthma, Hypertension..."
                  />

                  <TextAreaField
                    label="Allergies"
                    value={profile.allergies}
                    onChange={(value) =>
                      updateField("allergies", value)
                    }
                    disabled={inputDisabled}
                    placeholder="Mention medicine, food or other allergies..."
                  />

                  <TextAreaField
                    label="Current Medications"
                    value={profile.currentMedications}
                    onChange={(value) =>
                      updateField("currentMedications", value)
                    }
                    disabled={inputDisabled}
                    placeholder="List medicines you currently take..."
                    colSpan="lg:col-span-2"
                  />
                </div>
              </div>

              {/* INSURANCE */}
              <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex items-center gap-2.5 border-b border-slate-100 px-4 py-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50">
                    <SectionIcon type="insurance" />
                  </div>

                  <div>
                    <h2 className="text-sm font-bold text-slate-900">
                      Insurance Details
                    </h2>

                    <p className="text-[10px] text-slate-500">
                      Add your health insurance information
                    </p>
                  </div>
                </div>

                <div className="grid gap-3 p-4 md:grid-cols-3">
                  <Field
                    label="Insurance Provider"
                    value={profile.insuranceProvider}
                    onChange={(value) =>
                      updateField("insuranceProvider", value)
                    }
                    disabled={inputDisabled}
                    placeholder="Provider name"
                  />

                  <Field
                    label="Policy Number"
                    value={profile.insurancePolicyNumber}
                    onChange={(value) =>
                      updateField(
                        "insurancePolicyNumber",
                        value
                      )
                    }
                    disabled={inputDisabled}
                    placeholder="Policy number"
                  />

                  <Field
                    label="Insurance Expiry"
                    value={profile.insuranceExpiry}
                    onChange={(value) =>
                      updateField("insuranceExpiry", value)
                    }
                    disabled={inputDisabled}
                    type="date"
                  />
                </div>
              </div>

              {/* EMERGENCY */}
              <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex items-center gap-2.5 border-b border-slate-100 px-4 py-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50">
                    <SectionIcon type="emergency" />
                  </div>

                  <div>
                    <h2 className="text-sm font-bold text-slate-900">
                      Emergency Contact
                    </h2>

                    <p className="text-[10px] text-slate-500">
                      Someone we can contact during emergencies
                    </p>
                  </div>
                </div>

                <div className="grid gap-3 p-4 md:grid-cols-2 xl:grid-cols-4">
                  <Field
                    label="Contact Name"
                    value={profile.emergencyName}
                    onChange={(value) =>
                      updateField("emergencyName", value)
                    }
                    disabled={inputDisabled}
                    placeholder="Full name"
                  />

                  <Field
                    label="Relationship"
                    value={profile.emergencyRelationship}
                    onChange={(value) =>
                      updateField(
                        "emergencyRelationship",
                        value
                      )
                    }
                    disabled={inputDisabled}
                    placeholder="e.g. Father"
                  />

                  <Field
                    label="Phone Number"
                    value={profile.emergencyPhone}
                    onChange={(value) =>
                      updateField("emergencyPhone", value)
                    }
                    disabled={inputDisabled}
                    type="tel"
                    placeholder="Emergency phone"
                  />

                  <Field
                    label="Email"
                    value={profile.emergencyEmail}
                    onChange={(value) =>
                      updateField("emergencyEmail", value)
                    }
                    disabled={inputDisabled}
                    type="email"
                    placeholder="Email address"
                    error={errors.emergencyEmail}
                  />
                </div>
              </div>

              {/* ADDRESS */}
              <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex items-center gap-2.5 border-b border-slate-100 px-4 py-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50">
                    <SectionIcon type="address" />
                  </div>

                  <div>
                    <h2 className="text-sm font-bold text-slate-900">
                      Address Details
                    </h2>

                    <p className="text-[10px] text-slate-500">
                      Your current residential address
                    </p>
                  </div>
                </div>

                <div className="grid gap-3 p-4 md:grid-cols-2 xl:grid-cols-4">
                  <Field
                    label="Address"
                    value={profile.address}
                    onChange={(value) =>
                      updateField("address", value)
                    }
                    disabled={inputDisabled}
                    placeholder="House no., street, locality"
                    colSpan="md:col-span-2"
                    autoComplete="street-address"
                  />

                  <Field
                    label="City"
                    value={profile.city}
                    onChange={(value) =>
                      updateField("city", value)
                    }
                    disabled={inputDisabled}
                    placeholder="City"
                    autoComplete="address-level2"
                  />

                  <Field
                    label="State"
                    value={profile.state}
                    onChange={(value) =>
                      updateField("state", value)
                    }
                    disabled={inputDisabled}
                    placeholder="State"
                    autoComplete="address-level1"
                  />

                  <Field
                    label="Pincode"
                    value={profile.pincode}
                    onChange={(value) =>
                      updateField("pincode", value)
                    }
                    disabled={inputDisabled}
                    type="text"
                    placeholder="6 digit pincode"
                    error={errors.pincode}
                    autoComplete="postal-code"
                  />
                </div>
              </div>

              {/* BOTTOM SAVE BAR */}
              {isEditing && (
                <div className="sticky bottom-3 z-20 rounded-2xl border border-blue-100 bg-white/95 px-4 py-3 shadow-lg backdrop-blur">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-xs font-bold text-slate-900">
                        {hasChanges
                          ? "You have unsaved changes"
                          : "Profile is up to date"}
                      </p>

                      <p className="text-[10px] text-slate-500">
                        Review your information before saving.
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={handleCancel}
                        disabled={isSaving}
                        className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                      >
                        Discard
                      </button>

                      <button
                        type="submit"
                        disabled={isSaving || !hasChanges}
                        className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isSaving ? "Saving..." : "Save Profile"}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </section>
          </div>
        </form>
      </div>
    </main>
  );
}