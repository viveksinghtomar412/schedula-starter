
"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  CalendarDays,
  CheckCircle2,
  Clock3,
  MessageCircle,
  Phone,
  Search,
  Trash2,
  User,
  X,
  MapPin,
  Mail,
  FileText,
  RefreshCw,
  UserPlus,
  Filter,
  Check,
  CalendarClock,
  Ban,
  Send,
} from "lucide-react";

type AppointmentStatus =
  | "Confirmed"
  | "Rescheduling"
  | "Pending"
  | "Cancelled";

type Patient = {
  id: string;
  name: string;
  email: string;
  phone: string;
  age: number;
  gender: string;
  bloodGroup: string;
  lastAppointment: string;
  status: AppointmentStatus;
  allergies: string;
  conditions: string;
  medications: string;
  emergencyContact: string;
  address: string;
  appointmentDate: string;
  appointmentTime: string;
  appointmentType: string;
  reason: string;
  appointmentId: string;
  notes: string;
};

const demoPatients: Patient[] = [
  {
    id: "P001",
    name: "Aarav Sharma",
    email: "aarav.sharma@gmail.com",
    phone: "+91 98765 43210",
    age: 29,
    gender: "Male",
    bloodGroup: "O+",
    lastAppointment: "04 Sep 2026",
    status: "Confirmed",
    allergies: "None",
    conditions: "Seasonal Allergy",
    medications: "Cetirizine",
    emergencyContact: "+91 98765 11111",
    address: "Bhopal, Madhya Pradesh",
    appointmentDate: "05 Sep 2026",
    appointmentTime: "10:30 AM - 11:00 AM",
    appointmentType: "Video Consultation",
    reason: "Regular health consultation",
    appointmentId: "APT-1001",
    notes: "Patient requested online consultation.",
  },
  {
    id: "P002",
    name: "Priya Verma",
    email: "priya.verma@gmail.com",
    phone: "+91 99887 66554",
    age: 34,
    gender: "Female",
    bloodGroup: "B+",
    lastAppointment: "03 Sep 2026",
    status: "Rescheduling",
    allergies: "Dust",
    conditions: "Migraine",
    medications: "Sumatriptan",
    emergencyContact: "+91 99887 11122",
    address: "Indore, Madhya Pradesh",
    appointmentDate: "06 Sep 2026",
    appointmentTime: "12:00 PM - 12:30 PM",
    appointmentType: "Clinic Visit",
    reason: "Migraine follow-up",
    appointmentId: "APT-1002",
    notes: "Patient has requested a different appointment time.",
  },
  {
    id: "P003",
    name: "Rohan Gupta",
    email: "rohan.gupta@gmail.com",
    phone: "+91 97654 32109",
    age: 41,
    gender: "Male",
    bloodGroup: "A+",
    lastAppointment: "02 Sep 2026",
    status: "Pending",
    allergies: "Penicillin",
    conditions: "Hypertension",
    medications: "Amlodipine",
    emergencyContact: "+91 97654 11111",
    address: "Gwalior, Madhya Pradesh",
    appointmentDate: "07 Sep 2026",
    appointmentTime: "09:30 AM - 10:00 AM",
    appointmentType: "Clinic Visit",
    reason: "Blood pressure consultation",
    appointmentId: "APT-1003",
    notes: "Waiting for appointment confirmation.",
  },
  {
    id: "P004",
    name: "Ananya Singh",
    email: "ananya.singh@gmail.com",
    phone: "+91 91234 56789",
    age: 26,
    gender: "Female",
    bloodGroup: "AB+",
    lastAppointment: "01 Sep 2026",
    status: "Confirmed",
    allergies: "None",
    conditions: "Vitamin D Deficiency",
    medications: "Vitamin D3",
    emergencyContact: "+91 91234 11111",
    address: "Bhopal, Madhya Pradesh",
    appointmentDate: "08 Sep 2026",
    appointmentTime: "11:00 AM - 11:30 AM",
    appointmentType: "Video Consultation",
    reason: "Follow-up consultation",
    appointmentId: "APT-1004",
    notes: "Follow-up after previous treatment.",
  },
  {
    id: "P005",
    name: "Vikram Patel",
    email: "vikram.patel@gmail.com",
    phone: "+91 93456 78901",
    age: 38,
    gender: "Male",
    bloodGroup: "O-",
    lastAppointment: "31 Aug 2026",
    status: "Cancelled",
    allergies: "None",
    conditions: "Back Pain",
    medications: "Paracetamol",
    emergencyContact: "+91 93456 11111",
    address: "Ujjain, Madhya Pradesh",
    appointmentDate: "09 Sep 2026",
    appointmentTime: "03:00 PM - 03:30 PM",
    appointmentType: "Clinic Visit",
    reason: "Back pain consultation",
    appointmentId: "APT-1005",
    notes: "Appointment cancelled by patient.",
  },
  {
    id: "P006",
    name: "Neha Sharma",
    email: "neha.sharma@gmail.com",
    phone: "+91 94567 89012",
    age: 31,
    gender: "Female",
    bloodGroup: "A-",
    lastAppointment: "30 Aug 2026",
    status: "Rescheduling",
    allergies: "Pollen",
    conditions: "Asthma",
    medications: "Inhaler",
    emergencyContact: "+91 94567 11111",
    address: "Bhopal, Madhya Pradesh",
    appointmentDate: "10 Sep 2026",
    appointmentTime: "04:00 PM - 04:30 PM",
    appointmentType: "Video Consultation",
    reason: "Asthma follow-up",
    appointmentId: "APT-1006",
    notes: "Requested to move appointment to evening slot.",
  },
  {
    id: "P007",
    name: "Kunal Mehta",
    email: "kunal.mehta@gmail.com",
    phone: "+91 95678 90123",
    age: 45,
    gender: "Male",
    bloodGroup: "B-",
    lastAppointment: "29 Aug 2026",
    status: "Pending",
    allergies: "None",
    conditions: "Diabetes",
    medications: "Metformin",
    emergencyContact: "+91 95678 11111",
    address: "Dewas, Madhya Pradesh",
    appointmentDate: "11 Sep 2026",
    appointmentTime: "01:00 PM - 01:30 PM",
    appointmentType: "Clinic Visit",
    reason: "Diabetes check-up",
    appointmentId: "APT-1007",
    notes: "Appointment awaiting confirmation.",
  },
  {
    id: "P008",
    name: "Simran Khan",
    email: "simran.khan@gmail.com",
    phone: "+91 90123 45678",
    age: 28,
    gender: "Female",
    bloodGroup: "O+",
    lastAppointment: "28 Aug 2026",
    status: "Confirmed",
    allergies: "None",
    conditions: "Thyroid",
    medications: "Levothyroxine",
    emergencyContact: "+91 90123 11111",
    address: "Bhopal, Madhya Pradesh",
    appointmentDate: "12 Sep 2026",
    appointmentTime: "02:00 PM - 02:30 PM",
    appointmentType: "Video Consultation",
    reason: "Thyroid follow-up",
    appointmentId: "APT-1008",
    notes: "Routine follow-up.",
  },
];

const statusConfig = {
  Confirmed: {
    bg: "bg-green-50",
    text: "text-green-700",
    border: "border-green-200",
    dot: "bg-green-500",
    icon: CheckCircle2,
  },
  Rescheduling: {
    bg: "bg-purple-50",
    text: "text-purple-700",
    border: "border-purple-200",
    dot: "bg-purple-500",
    icon: RefreshCw,
  },
  Pending: {
    bg: "bg-amber-50",
    text: "text-amber-700",
    border: "border-amber-200",
    dot: "bg-amber-500",
    icon: Clock3,
  },
  Cancelled: {
    bg: "bg-red-50",
    text: "text-red-700",
    border: "border-red-200",
    dot: "bg-red-500",
    icon: X,
  },
};

export default function DoctorPatientsPage() {
  const [patients, setPatients] = useState<Patient[]>(demoPatients);

  const [search, setSearch] = useState("");

  const [filter, setFilter] = useState<
    "All" | AppointmentStatus
  >("All");

  const [selectedPatient, setSelectedPatient] =
    useState<Patient | null>(null);

  const [chatPatient, setChatPatient] = useState<Patient | null>(
    null
  );

  const [reschedulePatient, setReschedulePatient] =
    useState<Patient | null>(null);

  const [showAddPatient, setShowAddPatient] = useState(false);

  const [message, setMessage] = useState("");

  const [newDate, setNewDate] = useState("");
  const [newTime, setNewTime] = useState("");

  const [messages, setMessages] = useState<
    {
      sender: "doctor" | "patient";
      text: string;
      time: string;
    }[]
  >([]);

  const [newPatient, setNewPatient] = useState({
    name: "",
    email: "",
    phone: "",
    age: "",
    gender: "",
    bloodGroup: "",
    address: "",
  });

  const filteredPatients = useMemo(() => {
    return patients.filter((patient) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        patient.name.toLowerCase().includes(searchValue) ||
        patient.email.toLowerCase().includes(searchValue) ||
        patient.phone.includes(searchValue);

      const matchesFilter =
        filter === "All" || patient.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [patients, search, filter]);

  const totalPatients = patients.length;

  const confirmedCount = patients.filter(
    (p) => p.status === "Confirmed"
  ).length;

  const reschedulingCount = patients.filter(
    (p) => p.status === "Rescheduling"
  ).length;

  const pendingCount = patients.filter(
    (p) => p.status === "Pending"
  ).length;

  const cancelledCount = patients.filter(
    (p) => p.status === "Cancelled"
  ).length;

  const changeStatus = (
    id: string,
    status: AppointmentStatus,
    extra?: Partial<Patient>
  ) => {
    setPatients((prev) =>
      prev.map((patient) =>
        patient.id === id
          ? {
              ...patient,
              status,
              ...extra,
            }
          : patient
      )
    );
  };

  const handleConfirmPending = (patient: Patient) => {
    changeStatus(patient.id, "Confirmed", {
      notes: "Appointment confirmed by doctor.",
    });
  };

  const handleCancel = (patient: Patient) => {
    const confirmDelete = window.confirm(
      `Cancel appointment for ${patient.name}?`
    );

    if (!confirmDelete) return;

    changeStatus(patient.id, "Cancelled", {
      notes: "Appointment cancelled by doctor.",
    });
  };

  const handleDelete = (id: string) => {
    const patient = patients.find((p) => p.id === id);

    if (!patient) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete ${patient.name}?`
    );

    if (!confirmed) return;

    setPatients((prev) => prev.filter((p) => p.id !== id));

    setSelectedPatient(null);
  };

  const openReschedule = (patient: Patient) => {
    setReschedulePatient(patient);
    setNewDate("");
    setNewTime("");
  };

  const confirmReschedule = () => {
    if (!reschedulePatient) return;

    if (!newDate || !newTime) {
      alert("Please select new date and time.");
      return;
    }

    const formattedDate = new Date(
      `${newDate}T${newTime}`
    ).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

    const startTime = new Date(
      `${newDate}T${newTime}`
    ).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

    const endDate = new Date(
      new Date(`${newDate}T${newTime}`).getTime() +
        30 * 60 * 1000
    );

    const endTime = endDate.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

    changeStatus(reschedulePatient.id, "Confirmed", {
      appointmentDate: formattedDate,
      appointmentTime: `${startTime} - ${endTime}`,
      notes: "Appointment successfully rescheduled and confirmed.",
    });

    setReschedulePatient(null);
    setNewDate("");
    setNewTime("");
  };

  const openChat = (patient: Patient) => {
    setChatPatient(patient);

    setMessages([
      {
        sender: "patient",
        text:
          patient.status === "Rescheduling"
            ? "Hello doctor, I would like to reschedule my appointment."
            : "Hello doctor, I wanted to confirm my appointment.",
        time: "10:21 AM",
      },
      {
        sender: "doctor",
        text:
          patient.status === "Rescheduling"
            ? "Sure, please let me know which time works better for you."
            : "Hello, your appointment is confirmed. See you soon.",
        time: "10:24 AM",
      },
    ]);
  };

  const handleSendMessage = () => {
    if (!message.trim()) return;

    const time = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    setMessages((prev) => [
      ...prev,
      {
        sender: "doctor",
        text: message.trim(),
        time,
      },
    ]);

    setMessage("");
  };

  const handleAddPatient = () => {
    if (!newPatient.name.trim()) {
      alert("Please enter patient name.");
      return;
    }

    const patient: Patient = {
      id: `P${Date.now()}`,
      name: newPatient.name,
      email: newPatient.email || "Not provided",
      phone: newPatient.phone || "Not provided",
      age: Number(newPatient.age) || 0,
      gender: newPatient.gender || "Not specified",
      bloodGroup: newPatient.bloodGroup || "Unknown",
      lastAppointment: "New Patient",
      status: "Pending",
      allergies: "None",
      conditions: "Not available",
      medications: "None",
      emergencyContact: "Not provided",
      address: newPatient.address || "Not provided",
      appointmentDate: "Not scheduled",
      appointmentTime: "Not scheduled",
      appointmentType: "Not selected",
      reason: "New patient",
      appointmentId: `APT-${Date.now()}`,
      notes: "New patient added manually.",
    };

    setPatients((prev) => [patient, ...prev]);

    setNewPatient({
      name: "",
      email: "",
      phone: "",
      age: "",
      gender: "",
      bloodGroup: "",
      address: "",
    });

    setShowAddPatient(false);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* HEADER */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-100">
              <User size={23} />
            </div>

            <div>
              <h1 className="text-xl font-bold text-slate-900">
                Patients
              </h1>

              <p className="text-sm text-slate-500">
                Manage patients and appointments
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/doctor/dashboard"
              className="hidden rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 sm:block"
            >
              Dashboard
            </Link>

            <button
              onClick={() => setShowAddPatient(true)}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-100 hover:bg-blue-700"
            >
              <UserPlus size={18} />
              <span className="hidden sm:block">
                Add Patient
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1600px] px-6 py-7">
        {/* HERO */}
        <div className="mb-7 overflow-hidden rounded-3xl bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-600 p-7 text-white shadow-xl shadow-blue-100">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div>
              <p className="mb-2 text-sm font-semibold text-blue-100">
                DOCTOR PORTAL
              </p>

              <h2 className="text-3xl font-bold">
                Patient Management
              </h2>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-blue-100">
                Track appointments, handle rescheduling requests,
                communicate with patients and manage appointment
                status from one place.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <MiniStat
                label="Confirmed"
                value={confirmedCount}
              />

              <MiniStat
                label="Reschedule"
                value={reschedulingCount}
              />

              <MiniStat
                label="Pending"
                value={pendingCount}
              />

              <MiniStat
                label="Cancelled"
                value={cancelledCount}
              />
            </div>
          </div>
        </div>

        {/* STATS */}
        <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <StatCard
            title="Total Patients"
            value={totalPatients}
            icon={User}
            description="All patients"
            iconBg="bg-blue-50"
            iconColor="text-blue-600"
          />

          <StatCard
            title="Confirmed"
            value={confirmedCount}
            icon={CheckCircle2}
            description="Confirmed appointments"
            iconBg="bg-green-50"
            iconColor="text-green-600"
          />

          <StatCard
            title="Rescheduling"
            value={reschedulingCount}
            icon={RefreshCw}
            description="Schedule requests"
            iconBg="bg-purple-50"
            iconColor="text-purple-600"
          />

          <StatCard
            title="Pending"
            value={pendingCount}
            icon={Clock3}
            description="Awaiting confirmation"
            iconBg="bg-amber-50"
            iconColor="text-amber-600"
          />

          <StatCard
            title="Cancelled"
            value={cancelledCount}
            icon={X}
            description="Cancelled appointments"
            iconBg="bg-red-50"
            iconColor="text-red-600"
          />
        </div>

        {/* GRAPH */}
        <section className="mb-7 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Appointment Overview
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Live appointment status distribution
              </p>
            </div>

            <div className="rounded-xl bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700">
              {totalPatients} Total Appointments
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_320px]">
            {/* BAR GRAPH */}
            <div className="flex h-72 items-end justify-around gap-4 rounded-2xl bg-slate-50 px-6 pb-6 pt-8">
              <GraphBar
                label="Confirmed"
                value={confirmedCount}
                total={totalPatients}
                color="bg-green-500"
                light="bg-green-100"
              />

              <GraphBar
                label="Rescheduling"
                value={reschedulingCount}
                total={totalPatients}
                color="bg-purple-500"
                light="bg-purple-100"
              />

              <GraphBar
                label="Pending"
                value={pendingCount}
                total={totalPatients}
                color="bg-amber-500"
                light="bg-amber-100"
              />

              <GraphBar
                label="Cancelled"
                value={cancelledCount}
                total={totalPatients}
                color="bg-red-500"
                light="bg-red-100"
              />
            </div>

            {/* GRAPH LEGEND */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-1">
              <StatusSummary
                label="Confirmed"
                value={confirmedCount}
                total={totalPatients}
                color="bg-green-500"
                icon={<CheckCircle2 size={18} />}
              />

              <StatusSummary
                label="Rescheduling"
                value={reschedulingCount}
                total={totalPatients}
                color="bg-purple-500"
                icon={<RefreshCw size={18} />}
              />

              <StatusSummary
                label="Pending"
                value={pendingCount}
                total={totalPatients}
                color="bg-amber-500"
                icon={<Clock3 size={18} />}
              />

              <StatusSummary
                label="Cancelled"
                value={cancelledCount}
                total={totalPatients}
                color="bg-red-500"
                icon={<X size={18} />}
              />
            </div>
          </div>
        </section>

        {/* SEARCH */}
        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div className="relative w-full xl:max-w-xl">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search patient by name, email or phone..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
              />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto">
              <Filter size={17} className="text-slate-400" />

              {(
                [
                  "All",
                  "Confirmed",
                  "Rescheduling",
                  "Pending",
                  "Cancelled",
                ] as const
              ).map((item) => (
                <button
                  key={item}
                  onClick={() => setFilter(item)}
                  className={`whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-semibold ${
                    filter === item
                      ? "bg-blue-600 text-white shadow-md"
                      : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* PATIENT TABLE */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Patient Appointments
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {filteredPatients.length} patients found
              </p>
            </div>

            <div className="hidden items-center gap-2 rounded-xl bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700 sm:flex">
              <Activity size={17} />
              Live List
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1400px]">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                    Patient
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                    Appointment
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                    Contact
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                    Status
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredPatients.map((patient) => {
                  const config = statusConfig[patient.status];
                  const StatusIcon = config.icon;

                  return (
                    <tr
                      key={patient.id}
                      className="border-b border-slate-100 hover:bg-blue-50/40"
                    >
                      {/* PATIENT */}
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-4">
                          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 font-bold text-white shadow-md">
                            {patient.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")
                              .slice(0, 2)}
                          </div>

                          <div>
                            <p className="font-bold text-slate-900">
                              {patient.name}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              {patient.id} • {patient.age} yrs •{" "}
                              {patient.gender}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              Blood Group:{" "}
                              <b>{patient.bloodGroup}</b>
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* APPOINTMENT */}
                      <td className="px-6 py-5">
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                            <CalendarDays
                              size={16}
                              className="text-blue-600"
                            />
                            {patient.appointmentDate}
                          </div>

                          <div className="flex items-center gap-2 text-xs text-slate-500">
                            <Clock3 size={15} />
                            {patient.appointmentTime}
                          </div>

                          <p className="text-xs text-slate-500">
                            {patient.appointmentType}
                          </p>
                        </div>
                      </td>

                      {/* CONTACT */}
                      <td className="px-6 py-5">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <Phone size={15} className="text-blue-500" />
                            {patient.phone}
                          </div>

                          <div className="flex items-center gap-2 text-xs text-slate-500">
                            <Mail size={14} />
                            {patient.email}
                          </div>
                        </div>
                      </td>

                      {/* STATUS */}
                      <td className="px-6 py-5">
                        <div
                          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold ${config.bg} ${config.text} ${config.border}`}
                        >
                          <span
                            className={`h-2 w-2 rounded-full ${config.dot}`}
                          />

                          <StatusIcon size={14} />

                          {patient.status}
                        </div>
                      </td>

                      {/* ACTIONS */}
                      <td className="px-6 py-5">
                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() =>
                              setSelectedPatient(patient)
                            }
                            className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-bold text-white hover:bg-blue-700"
                          >
                            <FileText size={15} />
                            Details
                          </button>

                          {(patient.status === "Confirmed" ||
                            patient.status === "Rescheduling") && (
                            <button
                              onClick={() => openChat(patient)}
                              className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold ${
                                patient.status === "Confirmed"
                                  ? "bg-green-50 text-green-700 hover:bg-green-100"
                                  : "bg-purple-50 text-purple-700 hover:bg-purple-100"
                              }`}
                            >
                              <MessageCircle size={15} />
                              Chat
                            </button>
                          )}

                          {patient.status === "Pending" && (
                            <>
                              <button
                                onClick={() =>
                                  handleConfirmPending(patient)
                                }
                                className="flex items-center gap-1.5 rounded-lg bg-green-50 px-3 py-2 text-xs font-bold text-green-700 hover:bg-green-100"
                              >
                                <Check size={15} />
                                Confirm
                              </button>

                              <button
                                onClick={() =>
                                  handleCancel(patient)
                                }
                                className="flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-100"
                              >
                                <Ban size={15} />
                                Cancel
                              </button>
                            </>
                          )}

                          {patient.status === "Rescheduling" && (
                            <button
                              onClick={() =>
                                openReschedule(patient)
                              }
                              className="flex items-center gap-1.5 rounded-lg bg-purple-50 px-3 py-2 text-xs font-bold text-purple-700 hover:bg-purple-100"
                            >
                              <CalendarClock size={15} />
                              Reschedule
                            </button>
                          )}

                          <button
                            onClick={() =>
                              handleDelete(patient.id)
                            }
                            className="flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-100"
                          >
                            <Trash2 size={15} />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {filteredPatients.length === 0 && (
            <div className="px-6 py-16 text-center">
              <Search
                size={35}
                className="mx-auto text-slate-300"
              />

              <h3 className="mt-4 text-lg font-bold text-slate-900">
                No patients found
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Try another search or status filter.
              </p>
            </div>
          )}
        </section>
      </main>

      {/* DETAILS MODAL */}
      {selectedPatient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-5">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 font-bold text-white">
                  {selectedPatient.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .slice(0, 2)}
                </div>

                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Appointment Details
                  </h2>

                  <p className="text-sm text-slate-500">
                    {selectedPatient.name} •{" "}
                    {selectedPatient.appointmentId}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedPatient(null)}
                className="rounded-xl p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={21} />
              </button>
            </div>

            <div className="space-y-6 p-6">
              {/* STATUS */}
              <div
                className={`rounded-2xl border p-5 ${
                  statusConfig[selectedPatient.status].bg
                } ${
                  statusConfig[selectedPatient.status].border
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase text-slate-500">
                      Current Status
                    </p>

                    <p
                      className={`mt-2 text-xl font-bold ${
                        statusConfig[selectedPatient.status].text
                      }`}
                    >
                      {selectedPatient.status}
                    </p>
                  </div>

                  <StatusBadge status={selectedPatient.status} />
                </div>
              </div>

              {/* APPOINTMENT */}
              <div>
                <SectionTitle
                  icon={<CalendarDays size={18} />}
                  title="Appointment Information"
                />

                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                  <InfoItem
                    icon={<CalendarDays size={17} />}
                    label="Date"
                    value={selectedPatient.appointmentDate}
                  />

                  <InfoItem
                    icon={<Clock3 size={17} />}
                    label="Time"
                    value={selectedPatient.appointmentTime}
                  />

                  <InfoItem
                    icon={<FileText size={17} />}
                    label="Type"
                    value={selectedPatient.appointmentType}
                  />

                  <InfoItem
                    icon={<Activity size={17} />}
                    label="Reason"
                    value={selectedPatient.reason}
                  />
                </div>
              </div>

              {/* PATIENT */}
              <div>
                <SectionTitle
                  icon={<User size={18} />}
                  title="Patient Information"
                />

                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                  <InfoItem
                    icon={<User size={17} />}
                    label="Full Name"
                    value={selectedPatient.name}
                  />

                  <InfoItem
                    icon={<Mail size={17} />}
                    label="Email"
                    value={selectedPatient.email}
                  />

                  <InfoItem
                    icon={<Phone size={17} />}
                    label="Phone"
                    value={selectedPatient.phone}
                  />

                  <InfoItem
                    icon={<Activity size={17} />}
                    label="Age / Gender"
                    value={`${selectedPatient.age} / ${selectedPatient.gender}`}
                  />

                  <InfoItem
                    icon={<Activity size={17} />}
                    label="Blood Group"
                    value={selectedPatient.bloodGroup}
                  />

                  <InfoItem
                    icon={<MapPin size={17} />}
                    label="Address"
                    value={selectedPatient.address}
                  />
                </div>
              </div>

              {/* MEDICAL */}
              <div>
                <SectionTitle
                  icon={<Activity size={18} />}
                  title="Medical Information"
                />

                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                  <MedicalBox
                    title="Allergies"
                    value={selectedPatient.allergies}
                  />

                  <MedicalBox
                    title="Conditions"
                    value={selectedPatient.conditions}
                  />

                  <MedicalBox
                    title="Medications"
                    value={selectedPatient.medications}
                  />
                </div>
              </div>

              {/* ACTIONS */}
              <div className="flex flex-wrap gap-3 border-t border-slate-200 pt-5">
                {(selectedPatient.status === "Confirmed" ||
                  selectedPatient.status === "Rescheduling") && (
                  <button
                    onClick={() => {
                      openChat(selectedPatient);
                      setSelectedPatient(null);
                    }}
                    className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white hover:bg-blue-700"
                  >
                    <MessageCircle size={18} />
                    Chat with Patient
                  </button>
                )}

                {selectedPatient.status === "Rescheduling" && (
                  <button
                    onClick={() => {
                      openReschedule(selectedPatient);
                      setSelectedPatient(null);
                    }}
                    className="flex items-center gap-2 rounded-xl bg-purple-50 px-4 py-3 text-sm font-bold text-purple-700 hover:bg-purple-100"
                  >
                    <CalendarClock size={18} />
                    Reschedule
                  </button>
                )}

                {selectedPatient.status === "Pending" && (
                  <button
                    onClick={() => {
                      handleConfirmPending(selectedPatient);
                      setSelectedPatient(null);
                    }}
                    className="flex items-center gap-2 rounded-xl bg-green-50 px-4 py-3 text-sm font-bold text-green-700 hover:bg-green-100"
                  >
                    <Check size={18} />
                    Confirm Appointment
                  </button>
                )}

                <button
                  onClick={() =>
                    handleDelete(selectedPatient.id)
                  }
                  className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-bold text-red-600 hover:bg-red-100"
                >
                  <Trash2 size={18} />
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* RESCHEDULE MODAL */}
      {reschedulePatient && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
              <div>
                <div className="flex items-center gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                    <RefreshCw size={20} />
                  </div>

                  <h2 className="text-xl font-bold text-slate-900">
                    Reschedule Appointment
                  </h2>
                </div>

                <p className="mt-2 text-sm text-slate-500">
                  Select a new date and time for{" "}
                  <b>{reschedulePatient.name}</b>.
                </p>
              </div>

              <button
                onClick={() => setReschedulePatient(null)}
                className="rounded-xl p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={21} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div className="rounded-2xl border border-purple-200 bg-purple-50 p-4">
                <p className="text-xs font-semibold uppercase text-purple-500">
                  Current Appointment
                </p>

                <p className="mt-1 font-bold text-purple-900">
                  {reschedulePatient.appointmentDate}
                </p>

                <p className="text-sm text-purple-700">
                  {reschedulePatient.appointmentTime}
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  New Date
                </label>

                <input
                  type="date"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  min={new Date().toISOString().split("T")[0]}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-purple-500 focus:bg-white focus:ring-4 focus:ring-purple-50"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  New Time
                </label>

                <input
                  type="time"
                  value={newTime}
                  onChange={(e) => setNewTime(e.target.value)}
                  min="09:00"
                  max="18:00"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-purple-500 focus:bg-white focus:ring-4 focus:ring-purple-50"
                />

                <p className="mt-2 text-xs text-slate-400">
                  Available doctor timing: 9:00 AM – 6:00 PM
                </p>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-200 pt-5">
                <button
                  onClick={() => setReschedulePatient(null)}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  onClick={confirmReschedule}
                  className="flex items-center gap-2 rounded-xl bg-purple-600 px-5 py-3 text-sm font-bold text-white hover:bg-purple-700"
                >
                  <Check size={18} />
                  Confirm Reschedule
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CHAT MODAL */}
      {chatPatient && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="flex h-[650px] w-full max-w-lg flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
            <div
              className={`px-5 py-4 text-white ${
                chatPatient.status === "Confirmed"
                  ? "bg-gradient-to-r from-green-600 to-emerald-600"
                  : "bg-gradient-to-r from-purple-600 to-violet-600"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/20 font-bold">
                    {chatPatient.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .slice(0, 2)}
                  </div>

                  <div>
                    <p className="font-bold">
                      {chatPatient.name}
                    </p>

                    <p className="text-xs text-white/80">
                      {chatPatient.status} •{" "}
                      {chatPatient.appointmentDate}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setChatPatient(null)}
                  className="rounded-xl p-2 text-white/80 hover:bg-white/10"
                >
                  <X size={21} />
                </button>
              </div>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto bg-slate-50 p-5">
              {messages.map((item, index) => (
                <div
                  key={index}
                  className={`flex ${
                    item.sender === "doctor"
                      ? "justify-end"
                      : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[78%] rounded-2xl px-4 py-3 ${
                      item.sender === "doctor"
                        ? "rounded-br-md bg-blue-600 text-white"
                        : "rounded-bl-md border border-slate-200 bg-white text-slate-800"
                    }`}
                  >
                    <p className="text-sm leading-5">
                      {item.text}
                    </p>

                    <p
                      className={`mt-1 text-[10px] ${
                        item.sender === "doctor"
                          ? "text-blue-100"
                          : "text-slate-400"
                      }`}
                    >
                      {item.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-200 bg-white p-4">
              <div className="flex gap-2">
                <input
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleSendMessage();
                    }
                  }}
                  placeholder="Type message..."
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:bg-white"
                />

                <button
                  onClick={handleSendMessage}
                  className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white hover:bg-blue-700"
                >
                  <Send size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ADD PATIENT */}
      {showAddPatient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Add New Patient
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Create a new patient record.
                </p>
              </div>

              <button
                onClick={() => setShowAddPatient(false)}
                className="rounded-xl p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={21} />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 p-6 md:grid-cols-2">
              <FormInput
                label="Full Name"
                value={newPatient.name}
                onChange={(value) =>
                  setNewPatient({
                    ...newPatient,
                    name: value,
                  })
                }
                placeholder="Patient name"
              />

              <FormInput
                label="Email"
                value={newPatient.email}
                onChange={(value) =>
                  setNewPatient({
                    ...newPatient,
                    email: value,
                  })
                }
                placeholder="patient@email.com"
              />

              <FormInput
                label="Phone"
                value={newPatient.phone}
                onChange={(value) =>
                  setNewPatient({
                    ...newPatient,
                    phone: value,
                  })
                }
                placeholder="+91 XXXXX XXXXX"
              />

              <FormInput
                label="Age"
                value={newPatient.age}
                onChange={(value) =>
                  setNewPatient({
                    ...newPatient,
                    age: value,
                  })
                }
                placeholder="Age"
                type="number"
              />

              <FormInput
                label="Gender"
                value={newPatient.gender}
                onChange={(value) =>
                  setNewPatient({
                    ...newPatient,
                    gender: value,
                  })
                }
                placeholder="Male / Female"
              />

              <FormInput
                label="Blood Group"
                value={newPatient.bloodGroup}
                onChange={(value) =>
                  setNewPatient({
                    ...newPatient,
                    bloodGroup: value,
                  })
                }
                placeholder="O+"
              />

              <div className="md:col-span-2">
                <FormInput
                  label="Address"
                  value={newPatient.address}
                  onChange={(value) =>
                    setNewPatient({
                      ...newPatient,
                      address: value,
                    })
                  }
                  placeholder="Patient address"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-slate-200 px-6 py-5">
              <button
                onClick={() => setShowAddPatient(false)}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                onClick={handleAddPatient}
                className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700"
              >
                Save Patient
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ================= HELPERS ================= */

function MiniStat({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div className="min-w-[90px] rounded-2xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur">
      <p className="text-xs text-blue-100">{label}</p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon: Icon,
  description,
  iconBg,
  iconColor,
}: {
  title: string;
  value: number;
  icon: React.ElementType;
  description: string;
  iconBg: string;
  iconColor: string;
}) {
  return (
    <div className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <p className="mt-2 text-3xl font-bold text-slate-900">
            {value}
          </p>

          <p className="mt-1 text-xs text-slate-400">
            {description}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconBg} ${iconColor} transition group-hover:scale-110`}
        >
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

function GraphBar({
  label,
  value,
  total,
  color,
  light,
}: {
  label: string;
  value: number;
  total: number;
  color: string;
  light: string;
}) {
  const height =
    total > 0 ? Math.max((value / total) * 100, 8) : 8;

  return (
    <div className="flex h-full flex-1 flex-col items-center justify-end">
      <div className="mb-2 text-lg font-bold text-slate-800">
        {value}
      </div>

      <div
        className={`flex w-full max-w-[90px] items-end rounded-t-2xl ${light}`}
        style={{ height: "75%" }}
      >
        <div
          className={`w-full rounded-t-2xl ${color} transition-all duration-500`}
          style={{
            height: `${height}%`,
            minHeight: value > 0 ? "20px" : "5px",
          }}
        />
      </div>

      <p className="mt-3 text-center text-xs font-semibold text-slate-600">
        {label}
      </p>
    </div>
  );
}

function StatusSummary({
  label,
  value,
  total,
  color,
  icon,
}: {
  label: string;
  value: number;
  total: number;
  color: string;
  icon: React.ReactNode;
}) {
  const percentage =
    total > 0 ? Math.round((value / total) * 100) : 0;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={`h-2.5 w-2.5 rounded-full ${color}`} />

          <span className="text-sm font-semibold text-slate-700">
            {label}
          </span>
        </div>

        <span className="text-slate-400">{icon}</span>
      </div>

      <div className="mt-3 flex items-end justify-between">
        <span className="text-2xl font-bold text-slate-900">
          {value}
        </span>

        <span className="text-sm font-semibold text-slate-500">
          {percentage}%
        </span>
      </div>

      <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full ${color} transition-all duration-500`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

function StatusBadge({
  status,
}: {
  status: AppointmentStatus;
}) {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <div
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-bold ${config.bg} ${config.text} ${config.border}`}
    >
      <Icon size={14} />
      {status}
    </div>
  );
}

function SectionTitle({
  icon,
  title,
}: {
  icon: React.ReactNode;
  title: string;
}) {
  return (
    <div className="flex items-center gap-2 text-slate-900">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
        {icon}
      </div>

      <h3 className="font-bold">{title}</h3>
    </div>
  );
}

function InfoItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
      <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
        {icon}
        {label}
      </div>

      <p className="mt-2 text-sm font-semibold text-slate-800">
        {value}
      </p>
    </div>
  );
}

function MedicalBox({
  title,
  value,
}: {
  title: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
        {title}
      </p>

      <p className="mt-2 text-sm font-semibold text-slate-800">
        {value}
      </p>
    </div>
  );
}

function FormInput({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  type?: string;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </label>

      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
      />
    </div>
  );
}
