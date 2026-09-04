"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "../../Context/AuthContext";

export default function PatientRegisterPage() {
  const router = useRouter();
  const { registerPatient } = useAuth();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    dateOfBirth: "",
    gender: "",
    height: "",
    weight: "",
    bloodGroup: "",
    medicalConditions: "",
    allergies: "",
    currentMedications: "",
    insuranceProvider: "",
    insurancePolicyNumber: "",
    emergencyContactName: "",
    emergencyContactRelationship: "",
    emergencyContactPhone: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const updateField = (
    field: keyof typeof form,
    value: string
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setError("");
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.phone.trim() ||
      !form.password
    ) {
      setError("Please fill all required fields.");
      return;
    }

    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (form.phone.trim().length < 10) {
      setError("Please enter a valid phone number.");
      return;
    }

    setLoading(true);

    const success = registerPatient({
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),

      dateOfBirth: form.dateOfBirth,
      gender: form.gender,

      height: form.height,
      weight: form.weight,
      bloodGroup: form.bloodGroup,

      medicalConditions: form.medicalConditions
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),

      allergies: form.allergies
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),

      currentMedications: form.currentMedications
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),

      insuranceProvider: form.insuranceProvider.trim(),
      insurancePolicyNumber: form.insurancePolicyNumber.trim(),

      emergencyContactName: form.emergencyContactName.trim(),
      emergencyContactRelationship:
        form.emergencyContactRelationship.trim(),
      emergencyContactPhone: form.emergencyContactPhone.trim(),

      password: form.password,
    });

    if (!success) {
      setLoading(false);
      setError("A patient account with this email already exists.");
      return;
    }

    router.push("/patient-login");
  };

  return (
    <main className="min-h-screen bg-blue-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-2xl shadow-lg border border-blue-100 overflow-hidden">
          {/* Header */}
          <div className="bg-blue-600 px-6 md:px-8 py-7 text-white">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center">
                <span className="text-2xl font-bold">P</span>
              </div>

              <div>
                <h1 className="text-2xl md:text-3xl font-bold">
                  Patient Registration
                </h1>

                <p className="text-blue-100 mt-1">
                  Create your MediCare patient account
                </p>
              </div>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="p-6 md:p-8 space-y-8"
          >
            {error && (
              <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm">
                {error}
              </div>
            )}

            {/* Personal Information */}
            <section>
              <SectionTitle
                title="Personal Information"
                description="Enter your basic personal details."
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-5">
                <Input
                  label="Full Name"
                  required
                  value={form.name}
                  onChange={(value) => updateField("name", value)}
                  placeholder="Enter your full name"
                />

                <Input
                  label="Email Address"
                  required
                  type="email"
                  value={form.email}
                  onChange={(value) => updateField("email", value)}
                  placeholder="patient@example.com"
                />

                <Input
                  label="Phone Number"
                  required
                  type="tel"
                  value={form.phone}
                  onChange={(value) => updateField("phone", value)}
                  placeholder="9876543210"
                />

                <Input
                  label="Date of Birth"
                  type="date"
                  value={form.dateOfBirth}
                  onChange={(value) =>
                    updateField("dateOfBirth", value)
                  }
                />

                <Select
                  label="Gender"
                  value={form.gender}
                  onChange={(value) => updateField("gender", value)}
                  options={[
                    { value: "", label: "Select Gender" },
                    { value: "Male", label: "Male" },
                    { value: "Female", label: "Female" },
                    { value: "Other", label: "Other" },
                  ]}
                />

                <Select
                  label="Blood Group"
                  value={form.bloodGroup}
                  onChange={(value) =>
                    updateField("bloodGroup", value)
                  }
                  options={[
                    { value: "", label: "Select Blood Group" },
                    { value: "A+", label: "A+" },
                    { value: "A-", label: "A-" },
                    { value: "B+", label: "B+" },
                    { value: "B-", label: "B-" },
                    { value: "AB+", label: "AB+" },
                    { value: "AB-", label: "AB-" },
                    { value: "O+", label: "O+" },
                    { value: "O-", label: "O-" },
                  ]}
                />
              </div>
            </section>

            {/* Physical Details */}
            <section>
              <SectionTitle
                title="Physical Details"
                description="These details help doctors understand your health profile."
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-5">
                <Input
                  label="Height"
                  value={form.height}
                  onChange={(value) => updateField("height", value)}
                  placeholder="e.g. 175 cm"
                />

                <Input
                  label="Weight"
                  value={form.weight}
                  onChange={(value) => updateField("weight", value)}
                  placeholder="e.g. 70 kg"
                />
              </div>
            </section>

            {/* Medical Information */}
            <section>
              <SectionTitle
                title="Medical Information"
                description="Add your medical conditions, allergies and current medicines."
              />

              <div className="grid grid-cols-1 gap-5 mt-5">
                <TextArea
                  label="Medical Conditions"
                  value={form.medicalConditions}
                  onChange={(value) =>
                    updateField("medicalConditions", value)
                  }
                  placeholder="e.g. Diabetes, Hypertension"
                  hint="Separate multiple conditions with commas."
                />

                <TextArea
                  label="Allergies"
                  value={form.allergies}
                  onChange={(value) =>
                    updateField("allergies", value)
                  }
                  placeholder="e.g. Penicillin, Dust"
                  hint="Separate multiple allergies with commas."
                />

                <TextArea
                  label="Current Medications"
                  value={form.currentMedications}
                  onChange={(value) =>
                    updateField("currentMedications", value)
                  }
                  placeholder="e.g. Metformin, Aspirin"
                  hint="Separate multiple medicines with commas."
                />
              </div>
            </section>

            {/* Insurance */}
            <section>
              <SectionTitle
                title="Insurance Information"
                description="Optional insurance details."
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-5">
                <Input
                  label="Insurance Provider"
                  value={form.insuranceProvider}
                  onChange={(value) =>
                    updateField("insuranceProvider", value)
                  }
                  placeholder="e.g. LIC Health Insurance"
                />

                <Input
                  label="Policy Number"
                  value={form.insurancePolicyNumber}
                  onChange={(value) =>
                    updateField("insurancePolicyNumber", value)
                  }
                  placeholder="Enter policy number"
                />
              </div>
            </section>

            {/* Emergency Contact */}
            <section>
              <SectionTitle
                title="Emergency Contact"
                description="Provide someone we can contact during an emergency."
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-5">
                <Input
                  label="Contact Name"
                  value={form.emergencyContactName}
                  onChange={(value) =>
                    updateField("emergencyContactName", value)
                  }
                  placeholder="Emergency contact name"
                />

                <Input
                  label="Relationship"
                  value={form.emergencyContactRelationship}
                  onChange={(value) =>
                    updateField(
                      "emergencyContactRelationship",
                      value
                    )
                  }
                  placeholder="e.g. Father, Mother, Brother"
                />

                <Input
                  label="Emergency Contact Phone"
                  type="tel"
                  value={form.emergencyContactPhone}
                  onChange={(value) =>
                    updateField("emergencyContactPhone", value)
                  }
                  placeholder="9876543210"
                />
              </div>
            </section>

            {/* Account */}
            <section>
              <SectionTitle
                title="Account Security"
                description="Create a secure password for your patient account."
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-5">
                <Input
                  label="Password"
                  required
                  type="password"
                  value={form.password}
                  onChange={(value) =>
                    updateField("password", value)
                  }
                  placeholder="Minimum 6 characters"
                />

                <Input
                  label="Confirm Password"
                  required
                  type="password"
                  value={form.confirmPassword}
                  onChange={(value) =>
                    updateField("confirmPassword", value)
                  }
                  placeholder="Re-enter your password"
                />
              </div>
            </section>

            {/* Submit */}
            <div className="border-t border-gray-200 pt-6">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold py-3.5 rounded-lg transition"
              >
                {loading
                  ? "Creating Account..."
                  : "Create Patient Account"}
              </button>

              <p className="text-center text-sm text-gray-600 mt-5">
                Already have a patient account?{" "}
                <Link
                  href="/patient-login"
                  className="text-blue-600 font-semibold hover:underline"
                >
                  Login
                </Link>
              </p>

              <div className="text-center mt-3">
                <Link
                  href="/doctor-login"
                  className="text-sm text-gray-500 hover:text-blue-600"
                >
                  Doctor Login
                </Link>
              </div>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}

/* ---------- Reusable Components ---------- */

function SectionTitle({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div>
      <h2 className="text-lg font-bold text-gray-900">
        {title}
      </h2>

      <p className="text-sm text-gray-500 mt-1">
        {description}
      </p>
    </div>
  );
}

function Input({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  required = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label}
        {required && (
          <span className="text-red-500 ml-1">*</span>
        )}
      </label>

      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />
    </div>
  );
}

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: {
    value: string;
    label: string;
  }[];
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label}
      </label>

      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-gray-300 px-4 py-3 bg-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      >
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
          >
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function TextArea({
  label,
  value,
  onChange,
  placeholder,
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label}
      </label>

      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={3}
        className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none resize-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />

      {hint && (
        <p className="text-xs text-gray-400 mt-1">
          {hint}
        </p>
      )}
    </div>
  );
}