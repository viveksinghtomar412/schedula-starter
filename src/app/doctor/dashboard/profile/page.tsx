"use client";

import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import { useAuth } from "../../../../Context/AuthContext";

type DoctorProfile = {
  fullName: string;
  email: string;
  phone: string;
  gender: string;
  dob: string;
  specialization: string;
  qualification: string;
  experience: string;
  registrationNumber: string;
  clinicName: string;
  clinicAddress: string;
  city: string;
  state: string;
  pincode: string;
  languages: string;
  consultationMode: string;
  consultationFee: string;
  about: string;
};

const emptyProfile: DoctorProfile = {
  fullName: "",
  email: "",
  phone: "",
  gender: "",
  dob: "",
  specialization: "",
  qualification: "",
  experience: "",
  registrationNumber: "",
  clinicName: "",
  clinicAddress: "",
  city: "",
  state: "",
  pincode: "",
  languages: "",
  consultationMode: "Both",
  consultationFee: "",
  about: "",
};

export default function DoctorProfilePage() {
  const {
    currentUser,
    doctors,
    updateDoctor,
  } = useAuth();

  const [profile, setProfile] =
    useState<DoctorProfile>(emptyProfile);

  const [savedProfile, setSavedProfile] =
    useState<DoctorProfile>(emptyProfile);

  const [isEditing, setIsEditing] =
    useState(false);

  const [message, setMessage] =
    useState("");

  /* ---------------- LOAD DOCTOR DATA ---------------- */

  useEffect(() => {
    if (
      !currentUser ||
      currentUser.role !== "doctor"
    ) {
      return;
    }

    const loggedInDoctor = doctors.find(
      (doctor: any) =>
        String(doctor.id || "")
          .toLowerCase() ===
          String(currentUser.id || "")
            .toLowerCase() ||
        String(doctor.email || "")
          .toLowerCase() ===
          String(currentUser.email || "")
            .toLowerCase()
    );

    if (!loggedInDoctor) {
      return;
    }

    const doctor: any =
      loggedInDoctor;

    const loadedProfile: DoctorProfile = {
      fullName:
        doctor.name ||
        doctor.fullName ||
        doctor.doctorName ||
        "",

      email:
        doctor.email ||
        currentUser.email ||
        "",

      phone:
        doctor.phone ||
        doctor.mobile ||
        "",

      gender:
        doctor.gender || "",

      dob:
        doctor.dateOfBirth ||
        doctor.dob ||
        "",

      specialization:
        doctor.specialization ||
        doctor.specialty ||
        "",

      qualification:
        doctor.qualification ||
        doctor.qualifications ||
        "",

      experience:
        doctor.experience !==
        undefined
          ? String(
              doctor.experience
            )
          : "",

      registrationNumber:
        doctor.registrationNumber ||
        doctor.medicalRegistrationNumber ||
        "",

      clinicName:
        doctor.clinicName ||
        doctor.hospital ||
        doctor.clinic ||
        "",

      clinicAddress:
        doctor.clinicAddress ||
        doctor.address ||
        "",

      city:
        doctor.city || "",

      state:
        doctor.state || "",

      pincode:
        doctor.pincode ||
        doctor.pinCode ||
        "",

      languages:
        Array.isArray(
          doctor.languages
        )
          ? doctor.languages.join(
              ", "
            )
          : doctor.languages || "",

      consultationMode:
        doctor.consultationMode ||
        "Both",

      consultationFee:
        doctor.consultationFee !==
        undefined
          ? String(
              doctor.consultationFee
            )
          : "",

      about:
        doctor.bio ||
        doctor.about ||
        "",
    };

    setProfile(
      loadedProfile
    );

    setSavedProfile(
      loadedProfile
    );
  }, [
    currentUser,
    doctors,
  ]);

  /* ---------------- INPUT CHANGE ---------------- */

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement |
        HTMLTextAreaElement |
        HTMLSelectElement
    >
  ) => {
    const {
      name,
      value,
    } = e.target;

    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  /* ---------------- SAVE ---------------- */

  const handleSave = () => {
    if (
      !currentUser ||
      currentUser.role !== "doctor"
    ) {
      setMessage(
        "Doctor login information not found."
      );
      return;
    }

    updateDoctor(
      currentUser.id,
      {
        name:
          profile.fullName,

        phone:
          profile.phone,

        dateOfBirth:
          profile.dob,

        gender:
          profile.gender,

        specialization:
          profile.specialization,

        qualification:
          profile.qualification,

        experience:
          Number(
            profile.experience
          ) || 0,

        registrationNumber:
          profile.registrationNumber,

        clinicName:
          profile.clinicName,

        clinicAddress:
          profile.clinicAddress,

        consultationFee:
          Number(
            profile.consultationFee
          ) || 0,

        bio:
          profile.about,

        city:
          profile.city,

        state:
          profile.state,

        pincode:
          profile.pincode,

        languages:
          profile.languages,

        consultationMode:
          profile.consultationMode,
      } as any
    );

    setSavedProfile({
      ...profile,
    });

    setIsEditing(false);

    setMessage(
      "Profile updated successfully!"
    );

    setTimeout(() => {
      setMessage("");
    }, 3000);
  };

  /* ---------------- CANCEL ---------------- */

  const handleCancel = () => {
    setProfile({
      ...savedProfile,
    });

    setIsEditing(false);
    setMessage("");
  };

  /* ---------------- PROFILE COMPLETION ---------------- */

  const completion = useMemo(() => {
    const fields = [
      profile.fullName,
      profile.email,
      profile.phone,
      profile.gender,
      profile.dob,
      profile.specialization,
      profile.qualification,
      profile.experience,
      profile.registrationNumber,
      profile.clinicName,
      profile.clinicAddress,
      profile.city,
      profile.state,
      profile.pincode,
      profile.languages,
      profile.consultationFee,
      profile.about,
    ];

    const completed =
      fields.filter(
        (field) =>
          String(field).trim()
            .length > 0
      ).length;

    return Math.round(
      (completed /
        fields.length) *
        100
    );
  }, [profile]);

  /* ---------------- GOOGLE MAP URL ---------------- */

  const mapAddress = useMemo(() => {
    const address =
      [
        profile.clinicName,
        profile.clinicAddress,
        profile.city,
        profile.state,
        profile.pincode,
      ]
        .filter(
          Boolean
        )
        .join(", ");

    return address || "Bhopal";
  }, [
    profile.clinicName,
    profile.clinicAddress,
    profile.city,
    profile.state,
    profile.pincode,
  ]);

  const googleMapUrl = useMemo(() => {
    return `https://www.google.com/maps?q=${encodeURIComponent(
      mapAddress
    )}&output=embed`;
  }, [mapAddress]);

  /* ---------------- NOT LOGGED IN ---------------- */

  if (
    !currentUser ||
    currentUser.role !== "doctor"
  ) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-blue-50 p-5">
        <div className="w-full max-w-md rounded-2xl border border-blue-100 bg-white p-8 text-center shadow-xl">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-3xl">
            👨‍⚕️
          </div>

          <h1 className="text-xl font-bold text-slate-900">
            Doctor Not Logged In
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Please login with your
            doctor account to view
            your profile.
          </p>
        </div>
      </div>
    );
  }

  /* ---------------- INITIALS ---------------- */

  const initials =
    profile.fullName
      ? profile.fullName
          .replace(
            /^Dr\.\s*/i,
            ""
          )
          .split(" ")
          .filter(Boolean)
          .map(
            (name) => name[0]
          )
          .slice(0, 2)
          .join("")
          .toUpperCase()
      : "DR";

  return (
    <div className="min-h-screen bg-[#f5f9ff] p-3 md:p-5">
      <div className="mx-auto max-w-7xl">

        {/* ================= HEADER ================= */}

        <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-blue-600" />

              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-blue-600">
                Doctor Portal
              </span>
            </div>

            <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
              Doctor Profile
            </h1>

            <p className="text-xs text-slate-500">
              Manage your professional identity,
              clinic and consultation details.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {!isEditing ? (
              <button
                onClick={() =>
                  setIsEditing(true)
                }
                className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-blue-200 transition hover:bg-blue-700"
              >
                ✏️ Edit Profile
              </button>
            ) : (
              <>
                <button
                  onClick={
                    handleCancel
                  }
                  className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  onClick={handleSave}
                  className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-blue-200 transition hover:bg-blue-700"
                >
                  ✓ Save
                </button>
              </>
            )}
          </div>
        </div>

        {/* ================= MESSAGE ================= */}

        {message && (
          <div className="mb-4 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700">
            ✓ {message}
          </div>
        )}

        {/* ================= PROFILE HEADER ================= */}

        <div className="mb-4 overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">

          <div className="relative h-24 bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-500">
            <div className="absolute right-0 top-0 h-40 w-40 translate-x-10 -translate-y-16 rounded-full bg-white/10" />

            <div className="absolute bottom-3 left-5 text-white">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-blue-100">
                Professional Profile
              </p>
            </div>
          </div>

          <div className="px-5 pb-5">
            <div className="-mt-10 flex flex-col gap-3 md:flex-row md:items-end">

              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border-4 border-white bg-blue-100 text-2xl font-extrabold text-blue-700 shadow-lg">
                {initials}
              </div>

              <div className="min-w-0 flex-1">

                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-extrabold text-slate-900">
                    {profile.fullName ||
                      "Doctor"}
                  </h2>

                  <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-bold text-blue-700">
                    VERIFIED
                  </span>
                </div>

                <p className="text-sm font-semibold text-blue-600">
                  {profile.specialization ||
                    "Medical Specialist"}
                </p>

                <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                  <span>
                    📍{" "}
                    {profile.city ||
                      "Location not added"}
                  </span>

                  <span>
                    💼{" "}
                    {profile.experience ||
                      "0"}{" "}
                    Years
                  </span>

                  <span>
                    🎓{" "}
                    {profile.qualification ||
                      "Qualification not added"}
                  </span>
                </div>
              </div>

              <div className="w-full rounded-xl border border-blue-100 bg-blue-50/60 p-3 md:w-48">

                <div className="mb-1 flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-600">
                    Profile Complete
                  </span>

                  <span className="text-xs font-extrabold text-blue-600">
                    {completion}%
                  </span>
                </div>

                <div className="h-1.5 overflow-hidden rounded-full bg-blue-100">
                  <div
                    className="h-full rounded-full bg-blue-600 transition-all"
                    style={{
                      width: `${completion}%`,
                    }}
                  />
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* ================= PERSONAL + PROFESSIONAL ================= */}

        <div className="mb-4 grid grid-cols-1 gap-4 xl:grid-cols-2">

          {/* PERSONAL */}

          <section className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">

            <SectionHeader
              icon="👤"
              title="Personal Information"
              description="Basic doctor information"
            />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

              <InputField
                label="Full Name"
                name="fullName"
                value={profile.fullName}
                onChange={
                  handleChange
                }
                disabled={!isEditing}
              />

              <InputField
                label="Email"
                name="email"
                type="email"
                value={profile.email}
                onChange={
                  handleChange
                }
                disabled={true}
              />

              <InputField
                label="Phone"
                name="phone"
                value={profile.phone}
                onChange={
                  handleChange
                }
                disabled={!isEditing}
              />

              <SelectField
                label="Gender"
                name="gender"
                value={profile.gender}
                onChange={
                  handleChange
                }
                disabled={!isEditing}
                options={[
                  "",
                  "Male",
                  "Female",
                  "Other",
                ]}
              />

              <InputField
                label="Date of Birth"
                name="dob"
                type="date"
                value={profile.dob}
                onChange={
                  handleChange
                }
                disabled={!isEditing}
              />

              <InputField
                label="Languages"
                name="languages"
                value={profile.languages}
                onChange={
                  handleChange
                }
                disabled={!isEditing}
                placeholder="Hindi, English"
              />

            </div>
          </section>

          {/* PROFESSIONAL */}

          <section className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">

            <SectionHeader
              icon="🩺"
              title="Professional Information"
              description="Medical credentials and consultation"
            />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

              <InputField
                label="Specialization"
                name="specialization"
                value={
                  profile.specialization
                }
                onChange={
                  handleChange
                }
                disabled={!isEditing}
                placeholder="Cardiologist"
              />

              <InputField
                label="Qualification"
                name="qualification"
                value={
                  profile.qualification
                }
                onChange={
                  handleChange
                }
                disabled={!isEditing}
                placeholder="MBBS, MD"
              />

              <InputField
                label="Experience"
                name="experience"
                type="number"
                value={
                  profile.experience
                }
                onChange={
                  handleChange
                }
                disabled={!isEditing}
              />

              <InputField
                label="Registration Number"
                name="registrationNumber"
                value={
                  profile.registrationNumber
                }
                onChange={
                  handleChange
                }
                disabled={!isEditing}
              />

              <InputField
                label="Consultation Fee"
                name="consultationFee"
                type="number"
                value={
                  profile.consultationFee
                }
                onChange={
                  handleChange
                }
                disabled={!isEditing}
                placeholder="500"
              />

              <SelectField
                label="Consultation Mode"
                name="consultationMode"
                value={
                  profile.consultationMode
                }
                onChange={
                  handleChange
                }
                disabled={!isEditing}
                options={[
                  "Online",
                  "In-Clinic",
                  "Both",
                ]}
              />

            </div>
          </section>
        </div>

        {/* ================= CLINIC + MAP ================= */}

        <section className="mb-4 rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">

          <SectionHeader
            icon="📍"
            title="Clinic Location"
            description="Your clinic location on Google Maps"
          />

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[0.85fr_1.15fr]">

            {/* LOCATION DETAILS */}

            <div>

              <InputField
                label="Clinic / Hospital Name"
                name="clinicName"
                value={
                  profile.clinicName
                }
                onChange={
                  handleChange
                }
                disabled={!isEditing}
                placeholder="MediCare Clinic"
              />

              <div className="mt-3">
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  Clinic Address
                </label>

                <textarea
                  name="clinicAddress"
                  value={
                    profile.clinicAddress
                  }
                  onChange={
                    handleChange
                  }
                  disabled={!isEditing}
                  rows={4}
                  placeholder="Enter clinic address..."
                  className={`w-full resize-none rounded-xl border px-3 py-2.5 text-sm outline-none transition ${
                    isEditing
                      ? "border-blue-200 bg-blue-50/30 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                      : "cursor-not-allowed border-slate-200 bg-slate-50 text-slate-600"
                  }`}
                />
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2">

                <InputField
                  label="City"
                  name="city"
                  value={profile.city}
                  onChange={
                    handleChange
                  }
                  disabled={!isEditing}
                />

                <InputField
                  label="State"
                  name="state"
                  value={profile.state}
                  onChange={
                    handleChange
                  }
                  disabled={!isEditing}
                />

                <InputField
                  label="Pincode"
                  name="pincode"
                  value={
                    profile.pincode
                  }
                  onChange={
                    handleChange
                  }
                  disabled={!isEditing}
                />

              </div>

              <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50 p-3">

                <p className="text-[10px] font-bold uppercase tracking-wide text-blue-600">
                  Google Maps Location
                </p>

                <p className="mt-1 text-xs leading-5 text-slate-600">
                  Map automatically uses your
                  clinic name and address.
                  Update the address and save
                  your profile to change the
                  displayed location.
                </p>

                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    mapAddress
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex rounded-lg bg-blue-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-blue-700"
                >
                  🗺️ Open in Google Maps
                </a>

              </div>
            </div>

            {/* GOOGLE MAP */}

            <div className="overflow-hidden rounded-2xl border border-blue-100 bg-blue-50">

              <iframe
                key={googleMapUrl}
                src={googleMapUrl}
                width="100%"
                height="430"
                style={{
                  border: 0,
                }}
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
                title="Doctor Clinic Location"
              />

              <div className="border-t border-blue-100 bg-white px-4 py-3">

                <p className="text-xs font-semibold text-slate-600">
                  📍{" "}
                  {mapAddress}
                </p>

              </div>
            </div>

          </div>
        </section>

        {/* ================= ABOUT ================= */}

        <section className="mb-4 rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">

          <SectionHeader
            icon="📋"
            title="About Doctor"
            description="Professional introduction visible to patients"
          />

          <textarea
            name="about"
            value={profile.about}
            onChange={
              handleChange
            }
            disabled={!isEditing}
            rows={4}
            placeholder="Write a short professional introduction..."
            className={`w-full resize-none rounded-xl border px-3 py-3 text-sm outline-none transition ${
              isEditing
                ? "border-blue-200 bg-blue-50/30 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                : "cursor-not-allowed border-slate-200 bg-slate-50 text-slate-600"
            }`}
          />

        </section>

        {/* ================= SUMMARY ================= */}

        <section className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">

          <SectionHeader
            icon="📊"
            title="Profile Overview"
            description="Quick overview of your professional information"
          />

          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">

            <SummaryCard
              icon="💼"
              title="Experience"
              value={`${profile.experience || "0"} Years`}
            />

            <SummaryCard
              icon="🩺"
              title="Specialization"
              value={
                profile.specialization ||
                "Not Added"
              }
            />

            <SummaryCard
              icon="💰"
              title="Consultation"
              value={`₹${
                profile.consultationFee ||
                "0"
              }`}
            />

            <SummaryCard
              icon="📱"
              title="Mode"
              value={
                profile.consultationMode ||
                "Both"
              }
            />

          </div>
        </section>

      </div>
    </div>
  );
}

/* ================================================= */
/* SECTION HEADER */
/* ================================================= */

type SectionHeaderProps = {
  icon: string;
  title: string;
  description: string;
};

function SectionHeader({
  icon,
  title,
  description,
}: SectionHeaderProps) {
  return (
    <div className="mb-4 flex items-center gap-3 border-b border-blue-50 pb-3">

      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-lg">
        {icon}
      </div>

      <div>
        <h2 className="text-base font-extrabold text-slate-900">
          {title}
        </h2>

        <p className="text-[11px] text-slate-500">
          {description}
        </p>
      </div>

    </div>
  );
}

/* ================================================= */
/* INPUT */
/* ================================================= */

type InputFieldProps = {
  label: string;
  name: string;
  value: string;
  type?: string;
  placeholder?: string;
  disabled: boolean;
  onChange: (
    e: React.ChangeEvent<HTMLInputElement>
  ) => void;
};

function InputField({
  label,
  name,
  value,
  type = "text",
  placeholder,
  disabled,
  onChange,
}: InputFieldProps) {
  return (
    <div className="min-w-0">

      <label className="mb-1.5 block text-[11px] font-bold text-slate-600">
        {label}
      </label>

      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        disabled={disabled}
        placeholder={placeholder}
        className={`w-full rounded-xl border px-3 py-2.5 text-xs outline-none transition ${
          disabled
            ? "cursor-not-allowed border-slate-200 bg-slate-50 text-slate-600"
            : "border-blue-200 bg-blue-50/30 text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
        }`}
      />

    </div>
  );
}

/* ================================================= */
/* SELECT */
/* ================================================= */

type SelectFieldProps = {
  label: string;
  name: string;
  value: string;
  options: string[];
  disabled: boolean;
  onChange: (
    e: React.ChangeEvent<HTMLSelectElement>
  ) => void;
};

function SelectField({
  label,
  name,
  value,
  options,
  disabled,
  onChange,
}: SelectFieldProps) {
  return (
    <div className="min-w-0">

      <label className="mb-1.5 block text-[11px] font-bold text-slate-600">
        {label}
      </label>

      <select
        name={name}
        value={value}
        onChange={onChange}
        disabled={disabled}
        className={`w-full rounded-xl border px-3 py-2.5 text-xs outline-none transition ${
          disabled
            ? "cursor-not-allowed border-slate-200 bg-slate-50 text-slate-600"
            : "border-blue-200 bg-blue-50/30 text-slate-800 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
        }`}
      >

        {options.map(
          (option) => (
            <option
              key={option}
              value={option}
            >
              {option ||
                "Select"}
            </option>
          )
        )}

      </select>
    </div>
  );
}

/* ================================================= */
/* SUMMARY CARD */
/* ================================================= */

type SummaryCardProps = {
  icon: string;
  title: string;
  value: string;
};

function SummaryCard({
  icon,
  title,
  value,
}: SummaryCardProps) {
  return (
    <div className="rounded-xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white p-3 transition hover:-translate-y-0.5 hover:shadow-md hover:shadow-blue-100/50">

      <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-white text-lg shadow-sm">
        {icon}
      </div>

      <p className="text-[9px] font-bold uppercase tracking-wide text-slate-400">
        {title}
      </p>

      <p className="mt-0.5 truncate text-xs font-extrabold text-slate-900">
        {value}
      </p>

    </div>
  );
}