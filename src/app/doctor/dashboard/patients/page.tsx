
'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';

type Patient = {
  id: string;
  name: string;
  email: string;
  phone: string;
  age: string;
  gender: string;
  bloodGroup: string;
  lastAppointment: string;
  status: 'Active' | 'Recent';
  allergies: string;
  conditions: string;
  medications: string;
  emergencyContact: string;
  address: string;
};

const demoPatients: Patient[] = [
  {
    id: 'P001',
    name: 'Aarav Sharma',
    email: 'aarav.sharma@example.com',
    phone: '+91 98765 43210',
    age: '28',
    gender: 'Male',
    bloodGroup: 'B+',
    lastAppointment: '02 Sep 2026',
    status: 'Active',
    allergies: 'None reported',
    conditions: 'No known condition',
    medications: 'None',
    emergencyContact: '+91 98765 12345',
    address: 'Bhopal, Madhya Pradesh',
  },
  {
    id: 'P002',
    name: 'Priya Verma',
    email: 'priya.verma@example.com',
    phone: '+91 91234 56789',
    age: '32',
    gender: 'Female',
    bloodGroup: 'O+',
    lastAppointment: '30 Aug 2026',
    status: 'Recent',
    allergies: 'Dust allergy',
    conditions: 'Migraine',
    medications: 'As prescribed',
    emergencyContact: '+91 91234 11111',
    address: 'Gwalior, Madhya Pradesh',
  },
];

export default function DoctorPatientsPage() {
  const [patients, setPatients] = useState<Patient[]>(demoPatients);
  const [search, setSearch] = useState('');
  const [filter, setFilter] =
    useState<'All' | 'Active' | 'Recent'>('All');

  const [selectedPatient, setSelectedPatient] =
    useState<Patient | null>(null);

  const [showAddPatient, setShowAddPatient] = useState(false);

  const [newPatient, setNewPatient] = useState({
    name: '',
    email: '',
    phone: '',
    age: '',
    gender: '',
    bloodGroup: '',
    allergies: '',
    conditions: '',
    medications: '',
    emergencyContact: '',
    address: '',
  });

  const filteredPatients = useMemo(() => {
    const value = search.toLowerCase().trim();

    return patients.filter((patient) => {
      const matchesSearch =
        patient.name.toLowerCase().includes(value) ||
        patient.email.toLowerCase().includes(value) ||
        patient.phone.toLowerCase().includes(value);

      const matchesFilter =
        filter === 'All' || patient.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [patients, search, filter]);

  const activePatients = patients.filter(
    (patient) => patient.status === 'Active'
  ).length;

  const recentPatients = patients.filter(
    (patient) => patient.status === 'Recent'
  ).length;

  const handleAddPatient = (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!newPatient.name.trim()) {
      alert('Please enter patient name.');
      return;
    }

    const patient: Patient = {
      id: `P${Date.now()}`,
      name: newPatient.name,
      email: newPatient.email,
      phone: newPatient.phone,
      age: newPatient.age || 'Not provided',
      gender: newPatient.gender || 'Not provided',
      bloodGroup:
        newPatient.bloodGroup || 'Not provided',
      lastAppointment: 'No appointment yet',
      status: 'Active',
      allergies:
        newPatient.allergies || 'None reported',
      conditions:
        newPatient.conditions || 'None reported',
      medications:
        newPatient.medications || 'None',
      emergencyContact:
        newPatient.emergencyContact || 'Not provided',
      address:
        newPatient.address || 'Not provided',
    };

    setPatients((current) => [patient, ...current]);

    setNewPatient({
      name: '',
      email: '',
      phone: '',
      age: '',
      gender: '',
      bloodGroup: '',
      allergies: '',
      conditions: '',
      medications: '',
      emergencyContact: '',
      address: '',
    });

    setShowAddPatient(false);
  };

  return (
    <div className="min-h-screen bg-slate-50">

      {/* HEADER */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="flex min-h-20 items-center justify-between gap-4 px-6 lg:px-10">

          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Patients
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage patient information and medical history
            </p>
          </div>

          <div className="flex items-center gap-3">

            <button
              type="button"
              onClick={() => setShowAddPatient(true)}
              className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              + Add Patient
            </button>

            <Link
              href="/doctor/dashboard"
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              ← Dashboard
            </Link>

          </div>
        </div>
      </header>

      <main className="px-6 py-8 lg:px-10">

        {/* STATISTICS */}
        <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">

          <StatCard
            title="Total Patients"
            value={patients.length}
          />

          <StatCard
            title="Active Patients"
            value={activePatients}
          />

          <StatCard
            title="Recent Patients"
            value={recentPatients}
          />

          <StatCard
            title="Medical Records"
            value={patients.length}
          />

        </div>

        {/* SEARCH AND FILTER */}
        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

            <div className="relative w-full lg:max-w-xl">

              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg">
                🔎
              </span>

              <input
                type="text"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search patient by name, email or phone..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
              />

            </div>

            <div className="flex flex-wrap gap-2">

              {(['All', 'Active', 'Recent'] as const).map(
                (item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setFilter(item)}
                    className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                      filter === item
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {item}
                  </button>
                )
              )}

            </div>

          </div>
        </div>

        {/* PATIENT TABLE */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-200 px-6 py-5">

            <h2 className="text-lg font-bold text-slate-900">
              Patient List
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {filteredPatients.length}{' '}
              {filteredPatients.length === 1
                ? 'patient'
                : 'patients'}{' '}
              found
            </p>

          </div>

          {filteredPatients.length === 0 ? (

            <div className="px-6 py-16 text-center">

              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-2xl">
                👥
              </div>

              <h3 className="text-lg font-semibold text-slate-900">
                No patients found
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Try another search or add a new patient.
              </p>

            </div>

          ) : (

            <div className="overflow-x-auto">

              <table className="w-full min-w-[1000px]">

                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-left">

                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wide text-slate-500">
                      Patient
                    </th>

                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wide text-slate-500">
                      Age / Gender
                    </th>

                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wide text-slate-500">
                      Contact
                    </th>

                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wide text-slate-500">
                      Blood Group
                    </th>

                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wide text-slate-500">
                      Last Appointment
                    </th>

                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wide text-slate-500">
                      Status
                    </th>

                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wide text-slate-500">
                      Action
                    </th>

                  </tr>
                </thead>

                <tbody>

                  {filteredPatients.map((patient) => (

                    <tr
                      key={patient.id}
                      className="border-b border-slate-100 transition hover:bg-slate-50"
                    >

                      {/* PATIENT */}
                      <td className="px-6 py-5">

                        <div className="flex items-center gap-3">

                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
                            {patient.name
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <div>

                            <p className="font-semibold text-slate-900">
                              {patient.name}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              {patient.email ||
                                'Email not provided'}
                            </p>

                          </div>

                        </div>

                      </td>

                      {/* AGE / GENDER */}
                      <td className="px-6 py-5">

                        <p className="text-sm font-medium text-slate-800">
                          {patient.age}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {patient.gender}
                        </p>

                      </td>

                      {/* CONTACT */}
                      <td className="px-6 py-5">

                        <p className="text-sm text-slate-700">
                          {patient.phone ||
                            'Not provided'}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          {patient.email ||
                            'No email'}
                        </p>

                      </td>

                      {/* BLOOD GROUP */}
                      <td className="px-6 py-5">

                        <span className="rounded-lg bg-red-50 px-3 py-1.5 text-sm font-semibold text-red-600">
                          {patient.bloodGroup}
                        </span>

                      </td>

                      {/* APPOINTMENT */}
                      <td className="px-6 py-5">

                        <p className="text-sm text-slate-700">
                          {patient.lastAppointment}
                        </p>

                      </td>

                      {/* STATUS */}
                      <td className="px-6 py-5">

                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                            patient.status === 'Active'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-blue-50 text-blue-700'
                          }`}
                        >
                          {patient.status}
                        </span>

                      </td>

                      {/* ACTION */}
                      <td className="px-6 py-5">

                        <button
                          type="button"
                          onClick={() =>
                            setSelectedPatient(patient)
                          }
                          className="rounded-xl bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
                        >
                          View Details
                        </button>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          )}

        </div>

      </main>

      {/* PATIENT DETAILS MODAL */}
      {selectedPatient && (

        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onClick={() => setSelectedPatient(null)}
        >

          <div
            className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
            onClick={(event) =>
              event.stopPropagation()
            }
          >

            {/* MODAL HEADER */}
            <div className="flex items-start justify-between border-b border-slate-200 p-6">

              <div className="flex items-center gap-4">

                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-xl font-bold text-blue-700">
                  {selectedPatient.name
                    .charAt(0)
                    .toUpperCase()}
                </div>

                <div>

                  <h2 className="text-2xl font-bold text-slate-900">
                    {selectedPatient.name}
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Patient ID: {selectedPatient.id}
                  </p>

                </div>

              </div>

              <button
                type="button"
                onClick={() =>
                  setSelectedPatient(null)
                }
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200"
              >
                ✕
              </button>

            </div>

            <div className="p-6">

              {/* PERSONAL INFORMATION */}
              <SectionTitle title="Personal Information" />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

                <InfoItem
                  label="Full Name"
                  value={selectedPatient.name}
                />

                <InfoItem
                  label="Age"
                  value={selectedPatient.age}
                />

                <InfoItem
                  label="Gender"
                  value={selectedPatient.gender}
                />

                <InfoItem
                  label="Blood Group"
                  value={selectedPatient.bloodGroup}
                />

              </div>

              {/* CONTACT */}
              <div className="mt-8">

                <SectionTitle title="Contact Information" />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                  <InfoItem
                    label="Email"
                    value={
                      selectedPatient.email ||
                      'Not provided'
                    }
                  />

                  <InfoItem
                    label="Phone"
                    value={
                      selectedPatient.phone ||
                      'Not provided'
                    }
                  />

                  <InfoItem
                    label="Address"
                    value={selectedPatient.address}
                  />

                  <InfoItem
                    label="Emergency Contact"
                    value={
                      selectedPatient.emergencyContact
                    }
                  />

                </div>

              </div>

              {/* MEDICAL */}
              <div className="mt-8">

                <SectionTitle title="Medical Information" />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                  <InfoItem
                    label="Allergies"
                    value={selectedPatient.allergies}
                  />

                  <InfoItem
                    label="Existing Conditions"
                    value={selectedPatient.conditions}
                  />

                  <InfoItem
                    label="Current Medications"
                    value={selectedPatient.medications}
                  />

                  <InfoItem
                    label="Blood Group"
                    value={selectedPatient.bloodGroup}
                  />

                </div>

              </div>

              {/* APPOINTMENT */}
              <div className="mt-8">

                <SectionTitle title="Appointment History" />

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                    <div>

                      <p className="font-semibold text-slate-900">
                        Last Appointment
                      </p>

                      <p className="mt-1 text-sm text-slate-500">
                        {selectedPatient.lastAppointment}
                      </p>

                    </div>

                    <span className="w-fit rounded-full bg-blue-100 px-3 py-1.5 text-xs font-bold text-blue-700">
                      {selectedPatient.status}
                    </span>

                  </div>

                </div>

              </div>

              {/* ACTIONS */}
              <div className="mt-8">

                <SectionTitle title="Quick Actions" />

                <div className="flex flex-wrap gap-3">

                  <button
                    type="button"
                    onClick={() =>
                      alert(
                        'Prescription module will be connected next.'
                      )
                    }
                    className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    + Create Prescription
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      alert(
                        'Appointment history will be connected next.'
                      )
                    }
                    className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    View Appointment History
                  </button>

                </div>

              </div>

            </div>

          </div>

        </div>

      )}

      {/* ADD PATIENT MODAL */}
      {showAddPatient && (

        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onClick={() => setShowAddPatient(false)}
        >

          <div
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
            onClick={(event) =>
              event.stopPropagation()
            }
          >

            <div className="flex items-center justify-between border-b border-slate-200 p-6">

              <div>

                <h2 className="text-xl font-bold text-slate-900">
                  Add Patient
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Add patient information
                </p>

              </div>

              <button
                type="button"
                onClick={() =>
                  setShowAddPatient(false)
                }
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-500"
              >
                ✕
              </button>

            </div>

            <form
              onSubmit={handleAddPatient}
              className="p-6"
            >

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                <FormInput
                  label="Full Name"
                  value={newPatient.name}
                  required
                  onChange={(value) =>
                    setNewPatient((current) => ({
                      ...current,
                      name: value,
                    }))
                  }
                />

                <FormInput
                  label="Email"
                  type="email"
                  value={newPatient.email}
                  onChange={(value) =>
                    setNewPatient((current) => ({
                      ...current,
                      email: value,
                    }))
                  }
                />

                <FormInput
                  label="Phone"
                  value={newPatient.phone}
                  onChange={(value) =>
                    setNewPatient((current) => ({
                      ...current,
                      phone: value,
                    }))
                  }
                />

                <FormInput
                  label="Age"
                  value={newPatient.age}
                  onChange={(value) =>
                    setNewPatient((current) => ({
                      ...current,
                      age: value,
                    }))
                  }
                />

                <FormInput
                  label="Gender"
                  value={newPatient.gender}
                  onChange={(value) =>
                    setNewPatient((current) => ({
                      ...current,
                      gender: value,
                    }))
                  }
                />

                <FormInput
                  label="Blood Group"
                  value={newPatient.bloodGroup}
                  onChange={(value) =>
                    setNewPatient((current) => ({
                      ...current,
                      bloodGroup: value,
                    }))
                  }
                />

                <FormInput
                  label="Allergies"
                  value={newPatient.allergies}
                  onChange={(value) =>
                    setNewPatient((current) => ({
                      ...current,
                      allergies: value,
                    }))
                  }
                />

                <FormInput
                  label="Existing Conditions"
                  value={newPatient.conditions}
                  onChange={(value) =>
                    setNewPatient((current) => ({
                      ...current,
                      conditions: value,
                    }))
                  }
                />

                <FormInput
                  label="Current Medications"
                  value={newPatient.medications}
                  onChange={(value) =>
                    setNewPatient((current) => ({
                      ...current,
                      medications: value,
                    }))
                  }
                />

                <FormInput
                  label="Emergency Contact"
                  value={newPatient.emergencyContact}
                  onChange={(value) =>
                    setNewPatient((current) => ({
                      ...current,
                      emergencyContact: value,
                    }))
                  }
                />

              </div>

              <div className="mt-5">

                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Address
                </label>

                <textarea
                  value={newPatient.address}
                  onChange={(event) =>
                    setNewPatient((current) => ({
                      ...current,
                      address: event.target.value,
                    }))
                  }
                  rows={3}
                  placeholder="Patient address"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                />

              </div>

              <div className="mt-6 flex justify-end gap-3">

                <button
                  type="button"
                  onClick={() =>
                    setShowAddPatient(false)
                  }
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Save Patient
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}


/* STAT CARD */
function StatCard({
  title,
  value,
}: {
  title: string;
  value: number;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

      <p className="text-sm font-medium text-slate-500">
        {title}
      </p>

      <p className="mt-2 text-3xl font-bold text-slate-900">
        {value}
      </p>

    </div>
  );
}


/* SECTION TITLE */
function SectionTitle({
  title,
}: {
  title: string;
}) {
  return (
    <h3 className="mb-4 text-lg font-bold text-slate-900">
      {title}
    </h3>
  );
}


/* INFO ITEM */
function InfoItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">

      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
        {label}
      </p>

      <p className="mt-2 break-words text-sm font-semibold text-slate-800">
        {value}
      </p>

    </div>
  );
}


/* FORM INPUT */
function FormInput({
  label,
  value,
  onChange,
  type = 'text',
  required = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  required?: boolean;
}) {
  return (
    <div>

      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
        {required && (
          <span className="ml-1 text-red-500">
            *
          </span>
        )}
      </label>

      <input
        type={type}
        required={required}
        value={value}
        onChange={(event) =>
          onChange(event.target.value)
        }
        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
      />

    </div>
  );
}

