"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";

type Patient = {
  id?: string;
  name?: string;
  email?: string;
  phone?: string;
  age?: string | number;
  gender?: string;
};

type Appointment = {
  id?: string;
  patientId?: string;
  patientName?: string;
  patientEmail?: string;
  doctorId?: string;
  doctorName?: string;
  doctorSpecialization?: string;
  specialization?: string;
  date?: string;
  time?: string;
  status?: string;
  type?: string;
  consultationType?: string;
  mode?: string;
};

const USER_KEYS = [
  "currentUser",
  "schedula_current_user",
  "medicare_current_user",
  "user",
];

const APPOINTMENT_KEYS = [
  "appointments",
  "schedula_appointments",
  "medicare_appointments",
];

function readUser(): Patient | null {
  if (typeof window === "undefined") return null;

  for (const key of USER_KEYS) {
    try {
      const value = localStorage.getItem(key);

      if (!value) continue;

      const parsed = JSON.parse(value);

      if (parsed && typeof parsed === "object") {
        return parsed;
      }
    } catch {
      continue;
    }
  }

  return null;
}

function readAppointments(): Appointment[] {
  if (typeof window === "undefined") return [];

  for (const key of APPOINTMENT_KEYS) {
    try {
      const value = localStorage.getItem(key);

      if (!value) continue;

      const parsed = JSON.parse(value);

      if (Array.isArray(parsed)) {
        return parsed;
      }
    } catch {
      continue;
    }
  }

  return [];
}

function getInitial(name?: string, email?: string) {
  const value = name?.trim() || email?.trim() || "P";
  return value.charAt(0).toUpperCase();
}

function formatDate(date?: string) {
  if (!date) return "Not scheduled";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return date;
  }

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function normalizeStatus(status?: string) {
  return (status || "Pending").trim().toLowerCase();
}

function isUpcoming(appointment: Appointment) {
  const status = normalizeStatus(appointment.status);

  return [
    "pending",
    "confirmed",
    "upcoming",
    "rescheduled",
  ].includes(status);
}

function getConsultationType(appointment: Appointment) {
  return (
    appointment.type ||
    appointment.consultationType ||
    appointment.mode ||
    "Online Consultation"
  );
}

function getSpecialization(appointment: Appointment) {
  return (
    appointment.doctorSpecialization ||
    appointment.specialization ||
    "Medical Specialist"
  );
}

export default function PatientDashboard() {
  const [patient, setPatient] = useState<Patient | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    const loadData = () => {
      setPatient(readUser());
      setAppointments(readAppointments());
    };

    loadData();

    window.addEventListener("storage", loadData);

    return () => {
      window.removeEventListener("storage", loadData);
    };
  }, []);

  const patientName = patient?.name || "Patient";

  const patientAppointments = useMemo(() => {
    if (!appointments.length) return [];

    if (!patient?.id && !patient?.name && !patient?.email) {
      return appointments;
    }

    return appointments.filter((appointment) => {
      const sameId =
        patient?.id &&
        appointment.patientId &&
        String(patient.id) === String(appointment.patientId);

      const sameName =
        patient?.name &&
        appointment.patientName &&
        patient.name.trim().toLowerCase() ===
          appointment.patientName.trim().toLowerCase();

      const sameEmail =
        patient?.email &&
        appointment.patientEmail &&
        patient.email.trim().toLowerCase() ===
          appointment.patientEmail.trim().toLowerCase();

      return Boolean(sameId || sameName || sameEmail);
    });
  }, [appointments, patient]);

  const upcomingAppointments = useMemo(
    () => patientAppointments.filter(isUpcoming),
    [patientAppointments]
  );

  const completedAppointments = useMemo(
    () =>
      patientAppointments.filter(
        (appointment) =>
          normalizeStatus(appointment.status) === "completed"
      ),
    [patientAppointments]
  );

  const cancelledAppointments = useMemo(
    () =>
      patientAppointments.filter((appointment) =>
        ["cancelled", "canceled"].includes(
          normalizeStatus(appointment.status)
        )
      ),
    [patientAppointments]
  );

  const nextAppointment = upcomingAppointments[0];

  const recentAppointments = [...patientAppointments]
    .reverse()
    .slice(0, 5);

  const handleLogout = () => {
    USER_KEYS.forEach((key) => {
      localStorage.removeItem(key);
    });

    window.location.href = "/patient/login";
  };

  return (
    <div className="patient-dashboard">
      {/* ================= SIDEBAR ================= */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-logo">S</div>

          <div className="brand-content">
            <h1>Schedula</h1>
            <p>Patient Portal</p>
          </div>
        </div>

        <div className="menu-title">MAIN MENU</div>

        <nav className="navigation">
          <Link
            href="/patient/dashboard"
            className="nav-link active"
          >
            <span className="nav-symbol">⌂</span>
            <span>Dashboard</span>
          </Link>

          <Link
            href="/patient/dashboard/find-doctor"
            className="nav-link"
          >
            <span className="nav-symbol">⌕</span>
            <span>Find a Doctor</span>
          </Link>

          <Link
            href="/patient/dashboard/appointments"
            className="nav-link"
          >
            <span className="nav-symbol">▣</span>
            <span>Appointments</span>

            {upcomingAppointments.length > 0 && (
              <span className="nav-count">
                {upcomingAppointments.length}
              </span>
            )}
          </Link>

          <Link
            href="/patient/dashboard/doctors"
            className="nav-link"
          >
            <span className="nav-symbol">♙</span>
            <span>My Doctors</span>
          </Link>

          <Link
            href="/patient/dashboard/prescriptions"
            className="nav-link"
          >
            <span className="nav-symbol">▤</span>
            <span>Prescriptions</span>
          </Link>

          <Link
            href="/patient/dashboard/medical-records"
            className="nav-link"
          >
            <span className="nav-symbol">▥</span>
            <span>Medical Records</span>
          </Link>
        </nav>

        <div className="menu-title second-title">
          ACCOUNT
        </div>

        <nav className="navigation">
          <Link
            href="/patient/dashboard/notifications"
            className="nav-link"
          >
            <span className="nav-symbol">♢</span>
            <span>Notifications</span>

            {upcomingAppointments.length > 0 && (
              <span className="nav-count">
                {upcomingAppointments.length}
              </span>
            )}
          </Link>

          <Link
            href="/patient/dashboard/profile"
            className="nav-link"
          >
            <span className="nav-symbol">◯</span>
            <span>My Profile</span>
          </Link>
        </nav>

        <div className="sidebar-bottom">
          <div className="support-box">
            <div className="support-icon">?</div>

            <div>
              <strong>Need Help?</strong>
              <p>Contact Schedula Support</p>
            </div>
          </div>

          <button
            type="button"
            className="logout-button"
            onClick={handleLogout}
          >
            <span>↪</span>
            Logout
          </button>
        </div>
      </aside>

      {/* ================= MAIN ================= */}
      <main className="main">
        {/* HEADER */}
        <header className="header">
          <div className="header-left">
            <p>Patient Portal</p>
            <span>/</span>
            <strong>Dashboard</strong>
          </div>

          <div className="header-right">
            <Link
              href="/patient/dashboard/notifications"
              className="notification-button"
              aria-label="Notifications"
            >
              ♢

              {upcomingAppointments.length > 0 && (
                <span className="header-notification">
                  {upcomingAppointments.length}
                </span>
              )}
            </Link>

            <div className="profile-container">
              <button
                type="button"
                className="profile-button"
                onClick={() =>
                  setProfileOpen((current) => !current)
                }
              >
                <div className="profile-avatar">
                  {getInitial(
                    patient?.name,
                    patient?.email
                  )}
                </div>

                <div className="profile-info">
                  <strong>{patientName}</strong>
                  <span>Patient</span>
                </div>

                <span className="profile-arrow">⌄</span>
              </button>

              {profileOpen && (
                <div className="profile-dropdown">
                  <Link
                    href="/patient/dashboard/profile"
                    onClick={() => setProfileOpen(false)}
                  >
                    My Profile
                  </Link>

                  <Link
                    href="/patient/dashboard/appointments"
                    onClick={() => setProfileOpen(false)}
                  >
                    My Appointments
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* CONTENT */}
        <div className="content">
          {/* WELCOME */}
          <section className="welcome">
            <div>
              <span className="welcome-small">
                PATIENT DASHBOARD
              </span>

              <h2>
                Welcome back,{" "}
                <span>
                  {patientName.split(" ")[0]}!
                </span>
              </h2>

              <p>
                Manage your appointments, doctors and health
                records from one secure place.
              </p>
            </div>

            <Link
              href="/patient/dashboard/find-doctor"
              className="primary-button"
            >
              <span>+</span>
              Book an Appointment
            </Link>
          </section>

          {/* STATS */}
          <section className="stats">
            <div className="stat-card">
              <div className="stat-icon blue-icon">
                ▣
              </div>

              <div>
                <span>Upcoming Appointments</span>
                <strong>
                  {upcomingAppointments.length}
                </strong>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon green-icon">
                ✓
              </div>

              <div>
                <span>Completed Visits</span>
                <strong>
                  {completedAppointments.length}
                </strong>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon purple-icon">
                ▤
              </div>

              <div>
                <span>Prescriptions</span>
                <strong>0</strong>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon orange-icon">
                !
              </div>

              <div>
                <span>Cancelled</span>
                <strong>
                  {cancelledAppointments.length}
                </strong>
              </div>
            </div>
          </section>

          {/* APPOINTMENT + QUICK ACTIONS */}
          <section className="two-column">
            {/* UPCOMING APPOINTMENT */}
            <div className="card">
              <div className="card-header">
                <div>
                  <h3>Upcoming Appointment</h3>
                  <p>Your next scheduled consultation</p>
                </div>

                <Link href="/patient/dashboard/appointments">
                  View All
                </Link>
              </div>

              {nextAppointment ? (
                <div className="appointment-content">
                  <div className="doctor-row">
                    <div className="doctor-avatar">
                      {getInitial(
                        nextAppointment.doctorName,
                        "D"
                      )}
                    </div>

                    <div className="doctor-details">
                      <h4>
                        {nextAppointment.doctorName ||
                          "Doctor"}
                      </h4>

                      <p>
                        {getSpecialization(
                          nextAppointment
                        )}
                      </p>
                    </div>

                    <span className="confirmed">
                      {nextAppointment.status ||
                        "Confirmed"}
                    </span>
                  </div>

                  <div className="appointment-details">
                    <div>
                      <span className="detail-icon">
                        ▣
                      </span>

                      <div>
                        <small>Date</small>
                        <strong>
                          {formatDate(
                            nextAppointment.date
                          )}
                        </strong>
                      </div>
                    </div>

                    <div>
                      <span className="detail-icon">
                        ◷
                      </span>

                      <div>
                        <small>Time</small>
                        <strong>
                          {nextAppointment.time ||
                            "Not available"}
                        </strong>
                      </div>
                    </div>

                    <div>
                      <span className="detail-icon">
                        ◉
                      </span>

                      <div>
                        <small>Type</small>
                        <strong>
                          {getConsultationType(
                            nextAppointment
                          )}
                        </strong>
                      </div>
                    </div>
                  </div>

                  <div className="appointment-actions">
                    <Link
                      href="/patient/dashboard/appointments"
                      className="outline-button"
                    >
                      View Details
                    </Link>

                    {normalizeStatus(
                      nextAppointment.status
                    ) === "confirmed" &&
                      getConsultationType(
                        nextAppointment
                      )
                        .toLowerCase()
                        .includes("video") && (
                        <button
                          type="button"
                          className="join-button"
                        >
                          Join Consultation
                        </button>
                      )}
                  </div>
                </div>
              ) : (
                <div className="empty-appointment">
                  <div className="empty-circle">
                    ▣
                  </div>

                  <h4>No upcoming appointments</h4>

                  <p>
                    You don't have any upcoming
                    appointments.
                  </p>

                  <Link
                    href="/patient/dashboard/find-doctor"
                    className="empty-book-button"
                  >
                    Find a Doctor
                  </Link>
                </div>
              )}
            </div>

            {/* QUICK ACTIONS */}
            <div className="card">
              <div className="card-header">
                <div>
                  <h3>Quick Actions</h3>
                  <p>Frequently used services</p>
                </div>
              </div>

              <div className="quick-actions">
                <Link
                  href="/patient/dashboard/find-doctor"
                  className="quick-item"
                >
                  <div className="quick-icon blue-bg">
                    +
                  </div>

                  <div>
                    <strong>Find a Doctor</strong>
                    <span>
                      Search and book specialists
                    </span>
                  </div>

                  <b>›</b>
                </Link>

                <Link
                  href="/patient/dashboard/appointments"
                  className="quick-item"
                >
                  <div className="quick-icon purple-bg">
                    ▣
                  </div>

                  <div>
                    <strong>My Appointments</strong>
                    <span>
                      Manage your consultations
                    </span>
                  </div>

                  <b>›</b>
                </Link>

                <Link
                  href="/patient/dashboard/prescriptions"
                  className="quick-item"
                >
                  <div className="quick-icon green-bg">
                    ▤
                  </div>

                  <div>
                    <strong>Prescriptions</strong>
                    <span>
                      View your prescriptions
                    </span>
                  </div>

                  <b>›</b>
                </Link>

                <Link
                  href="/patient/dashboard/profile"
                  className="quick-item"
                >
                  <div className="quick-icon orange-bg">
                    ◯
                  </div>

                  <div>
                    <strong>My Profile</strong>
                    <span>
                      Update personal information
                    </span>
                  </div>

                  <b>›</b>
                </Link>
              </div>
            </div>
          </section>

          {/* RECENT APPOINTMENTS */}
          <section className="card recent-card">
            <div className="card-header">
              <div>
                <h3>Recent Appointments</h3>
                <p>Your appointment history</p>
              </div>

              <Link href="/patient/dashboard/appointments">
                View All
              </Link>
            </div>

            {recentAppointments.length > 0 ? (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Doctor</th>
                      <th>Specialization</th>
                      <th>Date</th>
                      <th>Time</th>
                      <th>Type</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {recentAppointments.map(
                      (appointment, index) => {
                        const status =
                          normalizeStatus(
                            appointment.status
                          );

                        return (
                          <tr
                            key={
                              appointment.id ||
                              `appointment-${index}`
                            }
                          >
                            <td>
                              <div className="table-doctor">
                                <div className="small-doctor">
                                  {getInitial(
                                    appointment.doctorName,
                                    "D"
                                  )}
                                </div>

                                <strong>
                                  {appointment.doctorName ||
                                    "Doctor"}
                                </strong>
                              </div>
                            </td>

                            <td>
                              {getSpecialization(
                                appointment
                              )}
                            </td>

                            <td>
                              {formatDate(
                                appointment.date
                              )}
                            </td>

                            <td>
                              {appointment.time || "--"}
                            </td>

                            <td>
                              {getConsultationType(
                                appointment
                              )}
                            </td>

                            <td>
                              <span
                                className={`status status-${status}`}
                              >
                                {appointment.status ||
                                  "Pending"}
                              </span>
                            </td>
                          </tr>
                        );
                      }
                    )}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="table-empty">
                <div>▣</div>
                <p>
                  No appointment history available yet.
                </p>

                <Link href="/patient/dashboard/find-doctor">
                  Book your first appointment
                </Link>
              </div>
            )}
          </section>

          {/* HEALTH INFORMATION */}
          <section className="health-banner">
            <div className="health-icon">✦</div>

            <div className="health-content">
              <strong>
                Keep your health information up to date
              </strong>

              <p>
                Complete your patient profile so doctors
                have the right information before your
                consultation.
              </p>
            </div>

            <Link href="/patient/dashboard/profile">
              Update Profile →
            </Link>
          </section>
        </div>
      </main>

      {/* ================= STYLES ================= */}

      <style jsx global>{`
        * {
          box-sizing: border-box;
        }

        html,
        body {
          margin: 0;
          padding: 0;
        }

        body {
          font-family:
            Inter,
            -apple-system,
            BlinkMacSystemFont,
            "Segoe UI",
            sans-serif;
          background: #f5f8fc;
          color: #172033;
        }

        a {
          text-decoration: none;
        }

        button {
          font-family: inherit;
        }

        .patient-dashboard {
          min-height: 100vh;
          background: #f5f8fc;
        }

        /* SIDEBAR */

        .sidebar {
          position: fixed;
          top: 0;
          left: 0;
          bottom: 0;
          width: 255px;
          background: #ffffff;
          border-right: 1px solid #e4ebf3;
          display: flex;
          flex-direction: column;
          z-index: 50;
        }

        .brand {
          height: 84px;
          padding: 0 24px;
          display: flex;
          align-items: center;
          gap: 12px;
          border-bottom: 1px solid #edf1f5;
        }

        .brand-logo {
          width: 43px;
          height: 43px;
          border-radius: 12px;
          background: #1769e8;
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 23px;
          font-weight: 800;
          box-shadow: 0 8px 20px rgba(23, 105, 232, 0.2);
        }

        .brand-content h1 {
          margin: 0;
          font-size: 21px;
          font-weight: 800;
          color: #1769e8;
          letter-spacing: -0.3px;
        }

        .brand-content p {
          margin: 2px 0 0;
          color: #8b96a7;
          font-size: 10px;
        }

        .menu-title {
          padding: 22px 25px 9px;
          color: #a0aaba;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 0.8px;
        }

        .second-title {
          padding-top: 9px;
        }

        .navigation {
          padding: 0 12px;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .nav-link {
          min-height: 45px;
          padding: 0 13px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          gap: 12px;
          color: #637084;
          font-size: 13px;
          font-weight: 600;
          transition: all 0.2s ease;
          position: relative;
        }

        .nav-link:hover {
          color: #1769e8;
          background: #f1f6ff;
        }

        .nav-link.active {
          color: #1769e8;
          background: #eaf3ff;
        }

        .nav-symbol {
          width: 21px;
          text-align: center;
          font-size: 17px;
          line-height: 1;
        }

        .nav-count {
          margin-left: auto;
          min-width: 20px;
          height: 20px;
          padding: 0 5px;
          border-radius: 20px;
          background: #1769e8;
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 9px;
        }

        .sidebar-bottom {
          margin-top: auto;
          padding: 14px;
        }

        .support-box {
          background: #f2f7ff;
          border: 1px solid #e3efff;
          border-radius: 10px;
          padding: 13px;
          display: flex;
          gap: 9px;
          margin-bottom: 10px;
        }

        .support-icon {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: #dcecff;
          color: #1769e8;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 800;
          font-size: 12px;
        }

        .support-box strong {
          display: block;
          font-size: 11px;
          color: #34445a;
        }

        .support-box p {
          margin: 3px 0 0;
          color: #8795a8;
          font-size: 9px;
        }

        .logout-button {
          width: 100%;
          height: 42px;
          border: 0;
          border-radius: 8px;
          background: transparent;
          color: #6e7b8e;
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 0 13px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 600;
        }

        .logout-button:hover {
          background: #fff1f1;
          color: #d84848;
        }

        /* MAIN */

        .main {
          margin-left: 255px;
          min-height: 100vh;
        }

        .header {
          height: 84px;
          background: #ffffff;
          border-bottom: 1px solid #e4ebf3;
          padding: 0 34px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .header-left {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
        }

        .header-left p {
          margin: 0;
          color: #8c98a8;
        }

        .header-left span {
          color: #b0bac7;
        }

        .header-left strong {
          color: #536176;
          font-weight: 600;
        }

        .header-right {
          display: flex;
          align-items: center;
          gap: 20px;
        }

        .notification-button {
          position: relative;
          width: 35px;
          height: 35px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #657287;
          font-size: 20px;
          border-radius: 8px;
        }

        .notification-button:hover {
          background: #f2f6fb;
          color: #1769e8;
        }

        .header-notification {
          position: absolute;
          top: 1px;
          right: 0;
          min-width: 16px;
          height: 16px;
          border-radius: 50%;
          background: #1769e8;
          color: white;
          font-size: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .profile-container {
          position: relative;
        }

        .profile-button {
          border: 0;
          background: transparent;
          display: flex;
          align-items: center;
          gap: 10px;
          cursor: pointer;
          padding: 2px;
        }

        .profile-avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: #1769e8;
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 14px;
          font-weight: 800;
        }

        .profile-info {
          text-align: left;
        }

        .profile-info strong {
          display: block;
          color: #28364a;
          font-size: 12px;
          font-weight: 700;
          max-width: 150px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .profile-info span {
          display: block;
          margin-top: 2px;
          color: #929dad;
          font-size: 10px;
        }

        .profile-arrow {
          color: #8c98a9;
          font-size: 14px;
        }

        .profile-dropdown {
          position: absolute;
          top: 51px;
          right: 0;
          width: 175px;
          background: #ffffff;
          border: 1px solid #e2e9f1;
          border-radius: 9px;
          box-shadow: 0 14px 35px rgba(20, 43, 70, 0.13);
          overflow: hidden;
          z-index: 100;
        }

        .profile-dropdown a,
        .profile-dropdown button {
          width: 100%;
          display: block;
          border: 0;
          background: #ffffff;
          padding: 12px 14px;
          text-align: left;
          color: #59677b;
          font-size: 12px;
          cursor: pointer;
        }

        .profile-dropdown a:hover,
        .profile-dropdown button:hover {
          background: #f3f7fc;
          color: #1769e8;
        }

        /* CONTENT */

        .content {
          width: 100%;
          max-width: 1550px;
          margin: 0 auto;
          padding: 29px 34px 40px;
        }

        .welcome {
          background: linear-gradient(135deg, #1769e8 0%, #0d42a6 100%);
          border-radius: 16px;
          padding: 32px 36px;
          color: white;
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 24px;
          box-shadow: 0 10px 25px rgba(23, 105, 232, 0.15);
        }

        .welcome-small {
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1px;
          opacity: 0.8;
        }

        .welcome h2 {
          margin: 6px 0 8px;
          font-size: 26px;
          font-weight: 700;
        }

        .welcome h2 span {
          color: #aaccff;
        }

        .welcome p {
          margin: 0;
          font-size: 13px;
          opacity: 0.9;
          max-width: 500px;
        }

        .primary-button {
          background: white;
          color: #1769e8;
          padding: 12px 20px;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 8px;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }

        .primary-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 15px rgba(0, 0, 0, 0.1);
        }

        /* STATS */

        .stats {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 20px;
          margin-bottom: 24px;
        }

        .stat-card {
          background: white;
          border-radius: 12px;
          padding: 20px;
          border: 1px solid #e4ebf3;
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .stat-icon {
          width: 48px;
          height: 48px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 18px;
          font-weight: 700;
        }

        .blue-icon { background: #eaf3ff; color: #1769e8; }
        .green-icon { background: #e6f9f0; color: #1021bc; }
        .purple-icon { background: #f3ebff; color: #8a2be2; }
        .orange-icon { background: #fff3eb; color: #ff6b00; }

        .stat-card span {
          display: block;
          font-size: 12px;
          color: #718096;
          margin-bottom: 4px;
        }

        .stat-card strong {
          font-size: 22px;
          color: #1a202c;
        }

        /* LAYOUT & CARDS */

        .two-column {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 24px;
          margin-bottom: 24px;
        }

        @media (max-width: 1024px) {
          .two-column {
            grid-template-columns: 1fr;
          }
        }

        .card {
          background: white;
          border-radius: 12px;
          border: 1px solid #e4ebf3;
          padding: 24px;
        }

        .card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 20px;
        }

        .card-header h3 {
          margin: 0;
          font-size: 16px;
          font-weight: 700;
          color: #1a202c;
        }

        .card-header p {
          margin: 2px 0 0;
          font-size: 12px;
          color: #718096;
        }

        .card-header a {
          font-size: 12px;
          color: #1769e8;
          font-weight: 600;
        }

        /* APPOINTMENT CARD */

        .doctor-row {
          display: flex;
          align-items: center;
          gap: 14px;
          padding-bottom: 16px;
          border-bottom: 1px solid #edf2f7;
          margin-bottom: 16px;
        }

        .doctor-avatar {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: #eaf3ff;
          color: #1769e8;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
        }

        .doctor-details h4 {
          margin: 0;
          font-size: 15px;
          color: #2d3748;
        }

        .doctor-details p {
          margin: 2px 0 0;
          font-size: 12px;
          color: #718096;
        }

        .confirmed {
          margin-left: auto;
          background: #e6f9f0;
          color: #047857;
          padding: 4px 10px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 600;
          text-transform: capitalize;
        }

        .appointment-details {
          display: flex;
          justify-content: space-between;
          margin-bottom: 20px;
        }

        .appointment-details > div {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .detail-icon {
          color: #1769e8;
        }

        .appointment-details small {
          display: block;
          font-size: 10px;
          color: #a0aec0;
          text-transform: uppercase;
        }

        .appointment-details strong {
          display: block;
          font-size: 12px;
          color: #2d3748;
        }

        .appointment-actions {
          display: flex;
          gap: 12px;
        }

        .outline-button {
          flex: 1;
          text-align: center;
          padding: 10px;
          border: 1px solid #cbd5e0;
          border-radius: 8px;
          color: #4a5568;
          font-size: 12px;
          font-weight: 600;
        }

        .join-button {
          flex: 1;
          background: #1769e8;
          color: white;
          border: 0;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
        }

        .empty-appointment {
          text-align: center;
          padding: 20px 0;
        }

        .empty-circle {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: #edf2f7;
          margin: 0 auto 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #a0aec0;
        }

        .empty-appointment h4 {
          margin: 0 0 4px;
          font-size: 14px;
          color: #2d3748;
        }

        .empty-appointment p {
          margin: 0 0 16px;
          font-size: 12px;
          color: #718096;
        }

        .empty-book-button {
          display: inline-block;
          background: #1769e8;
          color: white;
          padding: 8px 16px;
          border-radius: 6px;
          font-size: 12px;
          font-weight: 600;
        }

        /* QUICK ACTIONS */

        .quick-actions {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .quick-item {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 12px;
          border-radius: 8px;
          border: 1px solid #edf2f7;
          transition: background 0.2s ease;
        }

        .quick-item:hover {
          background: #f7fafc;
        }

        .quick-icon {
          width: 36px;
          height: 36px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
        }

        .blue-bg { background: #eaf3ff; color: #1769e8; }
        .purple-bg { background: #f3ebff; color: #8a2be2; }
        .green-bg { background: #e6f9f0; color: #1021bc; }
        .orange-bg { background: #fff3eb; color: #ff6b00; }

        .quick-item strong {
          display: block;
          font-size: 13px;
          color: #2d3748;
        }

        .quick-item span {
          display: block;
          font-size: 11px;
          color: #a0aec0;
        }

        .quick-item b {
          margin-left: auto;
          color: #cbd5e0;
          font-size: 16px;
        }

        /* RECENT TABLE */

        .table-container {
          overflow-x: auto;
        }

        table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }

        th {
          padding: 12px 16px;
          font-size: 11px;
          text-transform: uppercase;
          color: #a0aec0;
          border-bottom: 1px solid #edf2f7;
        }

        td {
          padding: 14px 16px;
          font-size: 13px;
          color: #4a5568;
          border-bottom: 1px solid #edf2f7;
        }

        .table-doctor {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .small-doctor {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: #eaf3ff;
          color: #1769e8;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 11px;
          font-weight: 700;
        }

        .status {
          padding: 4px 8px;
          border-radius: 12px;
          font-size: 11px;
          font-weight: 600;
          text-transform: capitalize;
        }

        .status-confirmed, .status-completed { background: #e6f9f0; color: #047857; }
        .status-pending { background: #fffbe3; color: #b45309; }
        .status-cancelled, .status-canceled { background: #ffebeb; color: #dc2626; }

        .table-empty {
          text-align: center;
          padding: 30px;
          color: #a0aec0;
        }

        /* HEALTH BANNER */

        .health-banner {
          background: #ebf8ff;
          border: 1px solid #bee3f8;
          border-radius: 12px;
          padding: 20px 24px;
          display: flex;
          align-items: center;
          gap: 16px;
          margin-top: 24px;
        }

        .health-icon {
          font-size: 20px;
          color: #3182ce;
        }

        .health-content strong {
          display: block;
          font-size: 14px;
          color: #2b6cb0;
        }

        .health-content p {
          margin: 2px 0 0;
          font-size: 12px;
          color: #4a5568;
        }

        .health-banner a {
          margin-left: auto;
          color: #2b6cb0;
          font-weight: 700;
          font-size: 12px;
          white-space: nowrap;
        }
      `}</style>
    </div>
  );
}