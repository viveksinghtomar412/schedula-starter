
"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

type Doctor = {
  id: number;
  name: string;
  specialization: string;
  experience: number;
  rating: number;
  reviews: number;
  fee: number;
  available: boolean;
  hospital: string;
  location: string;
  initials: string;
  qualification: string;
  registration: string;
  about: string;
  languages: string[];
  consultationTypes: string[];
  timings: string[];
};

const doctors: Doctor[] = [
  {
    id: 1,
    name: "Dr. Rahul Sharma",
    specialization: "General Physician",
    experience: 10,
    rating: 4.9,
    reviews: 128,
    fee: 500,
    available: true,
    hospital: "City Care Hospital",
    location: "Gwalior",
    initials: "RS",
    qualification: "MBBS, MD - General Medicine",
    registration: "MP Medical Council",
    about:
      "Dr. Rahul Sharma is an experienced General Physician providing comprehensive primary healthcare, preventive care and treatment for common medical conditions.",
    languages: ["English", "Hindi"],
    consultationTypes: ["Video Consultation", "In-clinic"],
    timings: ["09:00 AM - 12:00 PM", "05:00 PM - 08:00 PM"],
  },
  {
    id: 2,
    name: "Dr. Priya Mehta",
    specialization: "Dermatologist",
    experience: 8,
    rating: 4.8,
    reviews: 96,
    fee: 700,
    available: true,
    hospital: "Skin & Care Clinic",
    location: "Gwalior",
    initials: "PM",
    qualification: "MBBS, MD - Dermatology",
    registration: "MP Medical Council",
    about:
      "Dr. Priya Mehta specializes in skin, hair and nail disorders and provides personalized dermatological consultations.",
    languages: ["English", "Hindi"],
    consultationTypes: ["Video Consultation", "In-clinic"],
    timings: ["10:00 AM - 01:00 PM", "04:00 PM - 07:00 PM"],
  },
  {
    id: 3,
    name: "Dr. Amit Verma",
    specialization: "Cardiologist",
    experience: 15,
    rating: 4.9,
    reviews: 174,
    fee: 1000,
    available: false,
    hospital: "Heart Care Centre",
    location: "Gwalior",
    initials: "AV",
    qualification: "MBBS, MD, DM - Cardiology",
    registration: "MP Medical Council",
    about:
      "Dr. Amit Verma is a senior Cardiologist with extensive experience in diagnosis and management of cardiovascular conditions.",
    languages: ["English", "Hindi"],
    consultationTypes: ["Video Consultation", "In-clinic"],
    timings: ["11:00 AM - 02:00 PM"],
  },
  {
    id: 4,
    name: "Dr. Neha Gupta",
    specialization: "Gynecologist",
    experience: 9,
    rating: 4.7,
    reviews: 83,
    fee: 800,
    available: true,
    hospital: "Women Care Hospital",
    location: "Gwalior",
    initials: "NG",
    qualification: "MBBS, MS - Obstetrics & Gynecology",
    registration: "MP Medical Council",
    about:
      "Dr. Neha Gupta provides comprehensive women's healthcare, gynecological consultations and preventive care.",
    languages: ["English", "Hindi"],
    consultationTypes: ["Video Consultation", "In-clinic"],
    timings: ["09:30 AM - 12:30 PM", "05:00 PM - 08:00 PM"],
  },
  {
    id: 5,
    name: "Dr. Arjun Singh",
    specialization: "Orthopedic",
    experience: 12,
    rating: 4.8,
    reviews: 112,
    fee: 900,
    available: true,
    hospital: "LifeLine Hospital",
    location: "Gwalior",
    initials: "AS",
    qualification: "MBBS, MS - Orthopedics",
    registration: "MP Medical Council",
    about:
      "Dr. Arjun Singh specializes in orthopedic care, joint problems, sports injuries and musculoskeletal conditions.",
    languages: ["English", "Hindi"],
    consultationTypes: ["Video Consultation", "In-clinic"],
    timings: ["10:00 AM - 01:00 PM", "05:00 PM - 08:00 PM"],
  },
  {
    id: 6,
    name: "Dr. Kavita Jain",
    specialization: "Pediatrician",
    experience: 7,
    rating: 4.9,
    reviews: 75,
    fee: 600,
    available: true,
    hospital: "Kids Care Clinic",
    location: "Gwalior",
    initials: "KJ",
    qualification: "MBBS, MD - Pediatrics",
    registration: "MP Medical Council",
    about:
      "Dr. Kavita Jain provides pediatric consultations, child wellness care, vaccination guidance and treatment for common childhood illnesses.",
    languages: ["English", "Hindi"],
    consultationTypes: ["Video Consultation", "In-clinic"],
    timings: ["09:00 AM - 12:00 PM", "04:00 PM - 07:00 PM"],
  },
];

export default function DoctorProfilePage() {
  const params = useParams();

  const doctorId = Number(params?.id);

  const doctor =
    doctors.find((item) => item.id === doctorId) || doctors[0];

  return (
    <div className="page">
      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brandIcon">S</div>

          <div>
            <h2>Schedula</h2>
            <span>Healthcare made simple</span>
          </div>
        </div>

        <nav className="navigation">
          <Link
            href="/patient/dashboard"
            className="navItem"
          >
            <span className="navIcon">⌂</span>
            Dashboard
          </Link>

          <Link
            href="/patient/dashboard/find-doctor"
            className="navItem active"
          >
            <span className="navIcon">⚕</span>
            Find a Doctor
          </Link>

          <Link
            href="/patient/dashboard/appointments"
            className="navItem"
          >
            <span className="navIcon">▣</span>
            Appointments
          </Link>

          <Link
            href="/patient/dashboard/my-doctors"
            className="navItem"
          >
            <span className="navIcon">♙</span>
            My Doctors
          </Link>

          <Link
            href="/patient/dashboard/prescriptions"
            className="navItem"
          >
            <span className="navIcon">▤</span>
            Prescriptions
          </Link>

          <Link
            href="/patient/dashboard/medical-records"
            className="navItem"
          >
            <span className="navIcon">▥</span>
            Medical Records
          </Link>

          <div className="sectionTitle">ACCOUNT</div>

          <Link
            href="/patient/dashboard/notifications"
            className="navItem"
          >
            <span className="navIcon">♢</span>
            Notifications
          </Link>

          <Link
            href="/patient/dashboard/profile"
            className="navItem"
          >
            <span className="navIcon">◯</span>
            My Profile
          </Link>
        </nav>

        <div className="helpBox">
          <div className="helpIcon">?</div>

          <div>
            <strong>Need Help?</strong>

            <p>
              Our support team is here for you.
            </p>

            <button type="button">
              Contact Support
            </button>
          </div>
        </div>

        <button
          type="button"
          className="logoutButton"
        >
          <span>↪</span>
          Logout
        </button>
      </aside>

      {/* MAIN */}
      <main className="main">
        {/* HEADER */}
        <header className="header">
          <div>
            <p className="breadcrumb">
              Patient Portal / Find a Doctor / Doctor Profile
            </p>

            <h1>Doctor Profile</h1>

            <p className="subtitle">
              View doctor information and consultation details.
            </p>
          </div>

          <div className="profile">
            <div className="notification">
              ♢
            </div>

            <div className="avatar">
              P
            </div>

            <div className="profileText">
              <strong>Patient</strong>
              <span>Patient Account</span>
            </div>
          </div>
        </header>

        {/* BACK BUTTON */}
        <Link
          href="/patient/dashboard/find-doctor"
          className="backButton"
        >
          ← Back to Find a Doctor
        </Link>

        {/* PROFILE HERO */}
        <section className="profileHero">
          <div className="doctorLargeAvatar">
            {doctor.initials}
          </div>

          <div className="heroInfo">
            <div className="nameRow">
              <div>
                <h2>{doctor.name}</h2>

                <p className="specialization">
                  {doctor.specialization}
                </p>
              </div>

              <div
                className={
                  doctor.available
                    ? "status available"
                    : "status unavailable"
                }
              >
                <span className="statusDot"></span>

                {doctor.available
                  ? "Available for consultation"
                  : "Currently unavailable"}
              </div>
            </div>

            <div className="ratingRow">
              <span className="star">★</span>

              <strong>{doctor.rating}</strong>

              <span>
                {doctor.reviews} patient reviews
              </span>
            </div>

            <div className="heroDetails">
              <div>
                <span className="heroIcon">◷</span>
                <strong>
                  {doctor.experience} Years Experience
                </strong>
              </div>

              <div>
                <span className="heroIcon">🎓</span>
                <strong>
                  {doctor.qualification}
                </strong>
              </div>

              <div>
                <span className="heroIcon">⌂</span>
                <strong>
                  {doctor.hospital}
                </strong>
              </div>

              <div>
                <span className="heroIcon">●</span>
                <strong>
                  {doctor.location}
                </strong>
              </div>
            </div>
          </div>

          <div className="heroAction">
            <span>Consultation Fee</span>

            <strong>₹{doctor.fee}</strong>

            <small>per consultation</small>

            {doctor.available ? (
              <Link
                href={`/patient/dashboard/find-doctor/${doctor.id}/book`}
                className="bookButton"
              >
                Book Appointment
              </Link>
            ) : (
              <button
                className="disabledButton"
                disabled
              >
                Currently Unavailable
              </button>
            )}
          </div>
        </section>

        {/* CONTENT GRID */}
        <div className="contentGrid">
          {/* LEFT */}
          <div className="leftColumn">
            <section className="card">
              <div className="cardHeader">
                <div className="headerIcon">
                  ℹ
                </div>

                <div>
                  <h3>About the Doctor</h3>
                  <p>
                    Professional information and
                    experience
                  </p>
                </div>
              </div>

              <p className="aboutText">
                {doctor.about}
              </p>

              <div className="infoGrid">
                <div className="infoItem">
                  <span>Qualification</span>
                  <strong>
                    {doctor.qualification}
                  </strong>
                </div>

                <div className="infoItem">
                  <span>Registration</span>
                  <strong>
                    {doctor.registration}
                  </strong>
                </div>

                <div className="infoItem">
                  <span>Experience</span>
                  <strong>
                    {doctor.experience} Years
                  </strong>
                </div>

                <div className="infoItem">
                  <span>Languages</span>
                  <strong>
                    {doctor.languages.join(", ")}
                  </strong>
                </div>
              </div>
            </section>

            <section className="card">
              <div className="cardHeader">
                <div className="headerIcon">
                  ◷
                </div>

                <div>
                  <h3>Consultation Hours</h3>
                  <p>
                    Doctor's available consultation
                    timings
                  </p>
                </div>
              </div>

              <div className="timingList">
                {doctor.timings.map(
                  (timing, index) => (
                    <div
                      className="timingItem"
                      key={index}
                    >
                      <span className="day">
                        {index === 0
                          ? "Morning"
                          : "Evening"}
                      </span>

                      <strong>{timing}</strong>

                      <span className="open">
                        Available
                      </span>
                    </div>
                  )
                )}
              </div>
            </section>
          </div>

          {/* RIGHT */}
          <div className="rightColumn">
            <section className="card">
              <div className="cardHeader">
                <div className="headerIcon">
                  ◉
                </div>

                <div>
                  <h3>Consultation Options</h3>
                  <p>
                    Choose your preferred
                    consultation type
                  </p>
                </div>
              </div>

              <div className="consultationList">
                {doctor.consultationTypes.map(
                  (type) => (
                    <div
                      className="consultationItem"
                      key={type}
                    >
                      <div className="consultationIcon">
                        {type.includes("Video")
                          ? "▣"
                          : "⌂"}
                      </div>

                      <div>
                        <strong>{type}</strong>

                        <span>
                          {type.includes("Video")
                            ? "Consult from anywhere"
                            : "Visit the clinic"}
                        </span>
                      </div>
                    </div>
                  )
                )}
              </div>
            </section>

            <section className="card clinicCard">
              <div className="cardHeader">
                <div className="headerIcon">
                  ⌂
                </div>

                <div>
                  <h3>Clinic Information</h3>
                  <p>
                    Consultation location
                  </p>
                </div>
              </div>

              <h4>{doctor.hospital}</h4>

              <p className="clinicLocation">
                {doctor.location}
              </p>

              <button
                type="button"
                className="mapButton"
              >
                View Location
              </button>
            </section>
          </div>
        </div>

        {/* BOTTOM CTA */}
        <section className="bottomCTA">
          <div>
            <h3>
              Ready to book your appointment?
            </h3>

            <p>
              Select an available time slot and
              schedule your consultation with{" "}
              {doctor.name}.
            </p>
          </div>

          {doctor.available ? (
            <Link
              href={`/patient/dashboard/find-doctor/${doctor.id}/book`}
              className="ctaButton"
            >
              Book Appointment →
            </Link>
          ) : (
            <button
              className="ctaDisabled"
              disabled
            >
              Doctor Unavailable
            </button>
          )}
        </section>
      </main>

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

        button,
        input,
        select {
          font: inherit;
        }

        .page {
          min-height: 100vh;
          background: #f5f8fc;
        }

        /* SIDEBAR */

        .sidebar {
          position: fixed;
          left: 0;
          top: 0;
          width: 260px;
          height: 100vh;
          background: #ffffff;
          border-right: 1px solid #e5eaf1;
          padding: 25px 16px 18px;
          display: flex;
          flex-direction: column;
          z-index: 10;
        }

        .brand {
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 0 10px 27px;
          border-bottom: 1px solid #edf0f4;
        }

        .brandIcon {
          width: 42px;
          height: 42px;
          border-radius: 12px;
          background: #1264e8;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 23px;
          font-weight: 800;
        }

        .brand h2 {
          margin: 0;
          font-size: 20px;
          color: #1264e8;
        }

        .brand span {
          display: block;
          color: #8994a6;
          font-size: 10px;
          margin-top: 2px;
        }

        .navigation {
          padding-top: 22px;
        }

        .navItem {
          height: 46px;
          display: flex;
          align-items: center;
          gap: 13px;
          color: #667085;
          padding: 0 13px;
          border-radius: 9px;
          font-size: 14px;
          font-weight: 500;
          margin-bottom: 5px;
        }

        .navItem:hover {
          background: #f2f7ff;
          color: #1264e8;
        }

        .navItem.active {
          background: #eaf3ff;
          color: #1264e8;
          font-weight: 700;
        }

        .navIcon {
          width: 20px;
          text-align: center;
          font-size: 18px;
        }

        .sectionTitle {
          color: #a0a9b8;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.08em;
          padding: 20px 13px 9px;
        }

        .helpBox {
          margin-top: auto;
          background: #f0f7ff;
          border: 1px solid #dcecff;
          border-radius: 12px;
          padding: 14px;
          display: flex;
          gap: 10px;
        }

        .helpIcon {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: #dcecff;
          color: #1264e8;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 800;
          flex-shrink: 0;
        }

        .helpBox strong {
          color: #26364d;
          font-size: 12px;
        }

        .helpBox p {
          margin: 5px 0 8px;
          color: #7c8798;
          font-size: 10px;
          line-height: 1.4;
        }

        .helpBox button {
          border: 0;
          background: transparent;
          padding: 0;
          color: #1264e8;
          font-size: 10px;
          font-weight: 700;
          cursor: pointer;
        }

        .logoutButton {
          margin-top: 14px;
          height: 42px;
          border: 0;
          background: transparent;
          color: #7b8493;
          border-radius: 9px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 0 13px;
          font-size: 13px;
        }

        .logoutButton:hover {
          background: #f7f8fa;
          color: #e5484d;
        }

        /* MAIN */

        .main {
          margin-left: 260px;
          min-height: 100vh;
          padding: 30px 38px 50px;
        }

        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 22px;
        }

        .breadcrumb {
          margin: 0 0 7px;
          color: #8b95a6;
          font-size: 12px;
        }

        .header h1 {
          margin: 0;
          font-size: 29px;
          color: #172033;
          letter-spacing: -0.5px;
        }

        .subtitle {
          margin: 7px 0 0;
          color: #7c8798;
          font-size: 13px;
        }

        .profile {
          display: flex;
          align-items: center;
          gap: 11px;
        }

        .notification {
          width: 38px;
          height: 38px;
          border: 1px solid #e4e9f0;
          border-radius: 9px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #657186;
          background: #ffffff;
          margin-right: 8px;
        }

        .avatar {
          width: 42px;
          height: 42px;
          border-radius: 50%;
          background: #dbeaff;
          color: #1264e8;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 800;
        }

        .profileText strong {
          display: block;
          font-size: 13px;
          color: #253047;
        }

        .profileText span {
          display: block;
          color: #929baa;
          font-size: 10px;
          margin-top: 3px;
        }

        /* BACK */

        .backButton {
          display: inline-flex;
          align-items: center;
          height: 38px;
          padding: 0 13px;
          border-radius: 8px;
          background: #ffffff;
          border: 1px solid #dfe6ef;
          color: #526075;
          font-size: 11px;
          font-weight: 600;
          margin-bottom: 17px;
        }

        .backButton:hover {
          color: #1264e8;
          border-color: #c9dcf7;
          background: #f8fbff;
        }

        /* HERO */

        .profileHero {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 16px;
          padding: 25px;
          display: grid;
          grid-template-columns: 100px 1fr 205px;
          gap: 22px;
          align-items: center;
          margin-bottom: 20px;
        }

        .doctorLargeAvatar {
          width: 100px;
          height: 100px;
          border-radius: 50%;
          background: #e6f1ff;
          border: 5px solid #f5f9ff;
          color: #1264e8;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 27px;
          font-weight: 800;
        }

        .nameRow {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 15px;
        }

        .nameRow h2 {
          margin: 0;
          font-size: 24px;
          color: #172033;
        }

        .specialization {
          margin: 6px 0 0;
          color: #1264e8;
          font-size: 13px;
          font-weight: 700;
        }

        .status {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 7px 10px;
          border-radius: 20px;
          font-size: 9px;
          font-weight: 700;
          white-space: nowrap;
        }

        .status.available {
          color: #16824a;
          background: #eaf9f1;
        }

        .status.unavailable {
          color: #8a6670;
          background: #f8eef0;
        }

        .statusDot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: currentColor;
        }

        .ratingRow {
          display: flex;
          align-items: center;
          gap: 6px;
          margin-top: 11px;
          color: #8a94a4;
          font-size: 11px;
        }

        .ratingRow strong {
          color: #39465b;
        }

        .star {
          color: #f4ad24;
          font-size: 15px;
        }

        .heroDetails {
          display: flex;
          flex-wrap: wrap;
          gap: 10px 22px;
          margin-top: 16px;
        }

        .heroDetails div {
          display: flex;
          align-items: center;
          gap: 7px;
          color: #637086;
          font-size: 10px;
        }

        .heroIcon {
          color: #7e8da2;
        }

        .heroAction {
          border-left: 1px solid #edf0f4;
          padding-left: 22px;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .heroAction > span {
          color: #8b95a6;
          font-size: 10px;
        }

        .heroAction > strong {
          font-size: 28px;
          color: #172033;
          margin-top: 4px;
        }

        .heroAction small {
          color: #9aa3b0;
          font-size: 9px;
          margin-bottom: 15px;
        }

        .bookButton {
          width: 100%;
          height: 42px;
          border-radius: 8px;
          background: #1264e8;
          border: 1px solid #1264e8;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
        }

        .bookButton:hover {
          background: #0d55c9;
        }

        .disabledButton {
          width: 100%;
          height: 42px;
          border-radius: 8px;
          border: 1px solid #e0e4ea;
          background: #f4f5f7;
          color: #9ba3af;
          font-size: 10px;
          font-weight: 700;
          cursor: not-allowed;
        }

        /* CONTENT */

        .contentGrid {
          display: grid;
          grid-template-columns: 1.45fr 1fr;
          gap: 20px;
        }

        .leftColumn,
        .rightColumn {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          padding: 21px;
        }

        .cardHeader {
          display: flex;
          align-items: center;
          gap: 11px;
          padding-bottom: 17px;
          border-bottom: 1px solid #edf0f4;
        }

        .headerIcon {
          width: 38px;
          height: 38px;
          border-radius: 9px;
          background: #eaf3ff;
          color: #1264e8;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 800;
        }

        .cardHeader h3 {
          margin: 0;
          font-size: 15px;
          color: #263248;
        }

        .cardHeader p {
          margin: 4px 0 0;
          color: #8d97a7;
          font-size: 10px;
        }

        .aboutText {
          margin: 17px 0;
          color: #687589;
          font-size: 12px;
          line-height: 1.7;
        }

        .infoGrid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 15px;
          padding-top: 5px;
        }

        .infoItem {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .infoItem span {
          color: #939cab;
          font-size: 9px;
          text-transform: uppercase;
          letter-spacing: 0.04em;
        }

        .infoItem strong {
          color: #3e4b60;
          font-size: 11px;
          line-height: 1.5;
        }

        /* TIMINGS */

        .timingList {
          padding-top: 13px;
        }

        .timingItem {
          display: grid;
          grid-template-columns: 90px 1fr auto;
          align-items: center;
          gap: 10px;
          padding: 12px 0;
          border-bottom: 1px solid #f0f2f5;
        }

        .timingItem:last-child {
          border-bottom: 0;
        }

        .day {
          color: #8b95a6;
          font-size: 10px;
        }

        .timingItem strong {
          color: #435067;
          font-size: 11px;
        }

        .open {
          color: #16824a;
          background: #eaf9f1;
          border-radius: 20px;
          padding: 5px 8px;
          font-size: 8px;
          font-weight: 700;
        }

        /* CONSULTATION */

        .consultationList {
          padding-top: 13px;
        }

        .consultationItem {
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 12px;
          border: 1px solid #edf0f4;
          border-radius: 10px;
          margin-bottom: 9px;
        }

        .consultationItem:last-child {
          margin-bottom: 0;
        }

        .consultationIcon {
          width: 36px;
          height: 36px;
          border-radius: 8px;
          background: #f0f6ff;
          color: #1264e8;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .consultationItem strong {
          display: block;
          color: #3c485d;
          font-size: 11px;
        }

        .consultationItem span {
          display: block;
          color: #949dab;
          font-size: 9px;
          margin-top: 4px;
        }

        /* CLINIC */

        .clinicCard h4 {
          margin: 18px 0 5px;
          color: #303d52;
          font-size: 13px;
        }

        .clinicLocation {
          margin: 0 0 15px;
          color: #8791a1;
          font-size: 10px;
        }

        .mapButton {
          width: 100%;
          height: 38px;
          border: 1px solid #dce7f5;
          background: #f7faff;
          color: #1264e8;
          border-radius: 8px;
          font-size: 10px;
          font-weight: 700;
          cursor: pointer;
        }

        .mapButton:hover {
          background: #edf5ff;
        }

        /* BOTTOM CTA */

        .bottomCTA {
          margin-top: 20px;
          padding: 22px 24px;
          border-radius: 14px;
          background: #1264e8;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
        }

        .bottomCTA h3 {
          margin: 0;
          font-size: 16px;
        }

        .bottomCTA p {
          margin: 6px 0 0;
          font-size: 10px;
          opacity: 0.85;
          line-height: 1.5;
        }

        .ctaButton {
          min-width: 175px;
          height: 42px;
          padding: 0 18px;
          background: #ffffff;
          color: #1264e8;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 11px;
          font-weight: 800;
        }

        .ctaButton:hover {
          background: #f0f6ff;
        }

        .ctaDisabled {
          min-width: 175px;
          height: 42px;
          border: 0;
          border-radius: 8px;
          background: #dbe6f7;
          color: #70819a;
          font-size: 10px;
          font-weight: 700;
          cursor: not-allowed;
        }

        /* RESPONSIVE */

        @media (max-width: 1200px) {
          .profileHero {
            grid-template-columns: 90px 1fr;
          }

          .heroAction {
            grid-column: 1 / -1;
            border-left: 0;
            border-top: 1px solid #edf0f4;
            padding: 18px 0 0;
            align-items: flex-start;
          }

          .heroAction .bookButton,
          .heroAction .disabledButton {
            max-width: 240px;
          }

          .contentGrid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 800px) {
          .sidebar {
            position: static;
            width: 100%;
            height: auto;
          }

          .helpBox {
            margin-top: 20px;
          }

          .main {
            margin-left: 0;
            padding: 22px 18px 40px;
          }

          .header {
            align-items: flex-start;
            gap: 20px;
          }

          .profileText {
            display: none;
          }

          .profileHero {
            grid-template-columns: 1fr;
            text-align: center;
          }

          .doctorLargeAvatar {
            margin: auto;
          }

          .nameRow {
            flex-direction: column;
            align-items: center;
          }

          .heroDetails {
            justify-content: center;
          }

          .heroAction {
            align-items: center;
          }

          .heroAction .bookButton,
          .heroAction .disabledButton {
            max-width: none;
          }

          .bottomCTA {
            flex-direction: column;
            align-items: flex-start;
          }

          .ctaButton,
          .ctaDisabled {
            width: 100%;
          }
        }

        @media (max-width: 560px) {
          .header {
            flex-direction: column;
          }

          .profile {
            width: 100%;
          }

          .infoGrid {
            grid-template-columns: 1fr;
          }

          .timingItem {
            grid-template-columns: 1fr;
            gap: 5px;
          }

          .open {
            width: fit-content;
          }
        }
      `}</style>
    </div>
  );
}

