
"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";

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
  },
];

const specializations = [
  "All Specializations",
  "General Physician",
  "Dermatologist",
  "Cardiologist",
  "Gynecologist",
  "Orthopedic",
  "Pediatrician",
];

export default function FindDoctorPage() {
  const [search, setSearch] = useState("");
  const [specialization, setSpecialization] =
    useState("All Specializations");
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  const filteredDoctors = useMemo(() => {
    return doctors.filter((doctor) => {
      const searchText = search.toLowerCase().trim();

      const matchesSearch =
        !searchText ||
        doctor.name.toLowerCase().includes(searchText) ||
        doctor.specialization.toLowerCase().includes(searchText) ||
        doctor.hospital.toLowerCase().includes(searchText);

      const matchesSpecialization =
        specialization === "All Specializations" ||
        doctor.specialization === specialization;

      const matchesAvailability =
        !onlyAvailable || doctor.available;

      return (
        matchesSearch &&
        matchesSpecialization &&
        matchesAvailability
      );
    });
  }, [search, specialization, onlyAvailable]);

  return (
    <div className="page">
      <aside className="sidebar">
        <div className="brand">
          <div className="brandIcon">S</div>
          <div>
            <h2>Schedula</h2>
            <span>Healthcare made simple</span>
          </div>
        </div>

        <nav className="navigation">
          <Link href="/patient/dashboard" className="navItem">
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
            <p>Our support team is here for you.</p>
            <button>Contact Support</button>
          </div>
        </div>

        <button className="logoutButton">
          <span>↪</span>
          Logout
        </button>
      </aside>

      <main className="main">
        <header className="header">
          <div>
            <p className="breadcrumb">Patient Portal / Find a Doctor</p>
            <h1>Find a Doctor</h1>
            <p className="subtitle">
              Find the right doctor for your healthcare needs.
            </p>
          </div>

          <div className="profile">
            <div className="notification">♢</div>
            <div className="avatar">P</div>
            <div className="profileText">
              <strong>Patient</strong>
              <span>Patient Account</span>
            </div>
          </div>
        </header>

        <section className="searchPanel">
          <div className="searchHeading">
            <div className="searchIcon">⌕</div>
            <div>
              <h2>Search Doctors</h2>
              <p>
                Search by doctor name, specialization or hospital
              </p>
            </div>
          </div>

          <div className="filters">
            <div className="searchBox">
              <span>⌕</span>
              <input
                type="text"
                placeholder="Search doctor, specialization..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              value={specialization}
              onChange={(e) => setSpecialization(e.target.value)}
            >
              {specializations.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <label className="availableCheck">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) =>
                  setOnlyAvailable(e.target.checked)
                }
              />
              <span>Available now</span>
            </label>
          </div>
        </section>

        <section className="resultsHeader">
          <div>
            <h2>Available Doctors</h2>
            <p>
              {filteredDoctors.length} doctor
              {filteredDoctors.length !== 1 ? "s" : ""} found
            </p>
          </div>

          <select className="sortSelect">
            <option>Recommended</option>
            <option>Highest Rated</option>
            <option>Most Experienced</option>
            <option>Lowest Consultation Fee</option>
          </select>
        </section>

        {filteredDoctors.length === 0 ? (
          <div className="emptyState">
            <div className="emptyIcon">⚕</div>
            <h3>No doctors found</h3>
            <p>
              Try changing your search or specialization filter.
            </p>
            <button
              onClick={() => {
                setSearch("");
                setSpecialization("All Specializations");
                setOnlyAvailable(false);
              }}
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <section className="doctorGrid">
            {filteredDoctors.map((doctor) => (
              <article className="doctorCard" key={doctor.id}>
                <div className="cardTop">
                  <div className="doctorAvatar">
                    {doctor.initials}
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
                      ? "Available"
                      : "Currently Unavailable"}
                  </div>
                </div>

                <div className="doctorInfo">
                  <h3>{doctor.name}</h3>
                  <p className="specialization">
                    {doctor.specialization}
                  </p>

                  <div className="rating">
                    <span className="star">★</span>
                    <strong>{doctor.rating}</strong>
                    <span>
                      ({doctor.reviews} reviews)
                    </span>
                  </div>

                  <div className="details">
                    <div>
                      <span className="detailIcon">◷</span>
                      <span>
                        {doctor.experience} years experience
                      </span>
                    </div>

                    <div>
                      <span className="detailIcon">⌂</span>
                      <span>{doctor.hospital}</span>
                    </div>

                    <div>
                      <span className="detailIcon">●</span>
                      <span>{doctor.location}</span>
                    </div>
                  </div>
                </div>

                <div className="cardBottom">
                  <div className="fee">
                    <span>Consultation fee</span>
                    <strong>₹{doctor.fee}</strong>
                  </div>

                  <div className="actions">
                    <Link
                      href={`/patient/dashboard/find-doctor/${doctor.id}`}
                      className="viewButton"
                    >
                      View Profile
                    </Link>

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
                        Not Available
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </section>
        )}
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

        .main {
          margin-left: 260px;
          min-height: 100vh;
          padding: 30px 38px 50px;
        }

        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 28px;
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

        .searchPanel {
          background: #ffffff;
          border: 1px solid #e4eaf1;
          border-radius: 15px;
          padding: 22px;
          margin-bottom: 28px;
        }

        .searchHeading {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 20px;
        }

        .searchIcon {
          width: 40px;
          height: 40px;
          background: #eaf3ff;
          color: #1264e8;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 22px;
        }

        .searchHeading h2 {
          margin: 0;
          font-size: 16px;
        }

        .searchHeading p {
          margin: 4px 0 0;
          color: #8b95a6;
          font-size: 11px;
        }

        .filters {
          display: grid;
          grid-template-columns: 1fr 260px auto;
          gap: 12px;
          align-items: center;
        }

        .searchBox {
          height: 46px;
          border: 1px solid #dfe5ed;
          border-radius: 9px;
          display: flex;
          align-items: center;
          padding: 0 14px;
          gap: 10px;
          background: #ffffff;
        }

        .searchBox span {
          color: #8994a5;
          font-size: 20px;
        }

        .searchBox input {
          width: 100%;
          border: 0;
          outline: 0;
          color: #273247;
          font-size: 13px;
        }

        .searchBox input::placeholder {
          color: #a5adba;
        }

        .filters select,
        .sortSelect {
          height: 46px;
          border: 1px solid #dfe5ed;
          border-radius: 9px;
          background: #ffffff;
          color: #465166;
          padding: 0 13px;
          outline: 0;
          cursor: pointer;
          font-size: 12px;
        }

        .availableCheck {
          height: 46px;
          display: flex;
          align-items: center;
          gap: 8px;
          color: #526075;
          font-size: 12px;
          white-space: nowrap;
        }

        .availableCheck input {
          width: 16px;
          height: 16px;
          accent-color: #1264e8;
          cursor: pointer;
        }

        .resultsHeader {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 17px;
        }

        .resultsHeader h2 {
          margin: 0;
          font-size: 18px;
        }

        .resultsHeader p {
          margin: 5px 0 0;
          color: #8b95a6;
          font-size: 11px;
        }

        .sortSelect {
          width: 190px;
          height: 40px;
        }

        .doctorGrid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 18px;
        }

        .doctorCard {
          background: #ffffff;
          border: 1px solid #e4eaf1;
          border-radius: 14px;
          overflow: hidden;
          transition:
            transform 0.2s ease,
            box-shadow 0.2s ease;
        }

        .doctorCard:hover {
          transform: translateY(-3px);
          box-shadow: 0 10px 28px rgba(27, 57, 92, 0.09);
        }

        .cardTop {
          padding: 18px 18px 0;
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
        }

        .doctorAvatar {
          width: 62px;
          height: 62px;
          border-radius: 50%;
          background: #e7f1ff;
          color: #1264e8;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 18px;
          font-weight: 800;
          border: 3px solid #f3f8ff;
        }

        .status {
          display: flex;
          align-items: center;
          gap: 5px;
          padding: 6px 9px;
          border-radius: 20px;
          font-size: 9px;
          font-weight: 700;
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
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: currentColor;
        }

        .doctorInfo {
          padding: 15px 18px 18px;
        }

        .doctorInfo h3 {
          margin: 0;
          color: #1e293b;
          font-size: 16px;
        }

        .specialization {
          margin: 5px 0 10px;
          color: #1264e8;
          font-size: 11px;
          font-weight: 600;
        }

        .rating {
          display: flex;
          align-items: center;
          gap: 5px;
          font-size: 10px;
          color: #8a94a4;
        }

        .rating strong {
          color: #39465b;
        }

        .star {
          color: #f4ad24;
          font-size: 13px;
        }

        .details {
          border-top: 1px solid #edf0f4;
          margin-top: 14px;
          padding-top: 12px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .details div {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #697588;
          font-size: 10px;
        }

        .detailIcon {
          color: #8b96a7;
          width: 15px;
          text-align: center;
        }

        .cardBottom {
          border-top: 1px solid #edf0f4;
          padding: 14px 18px 17px;
        }

        .fee {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 13px;
        }

        .fee span {
          color: #8b95a6;
          font-size: 10px;
        }

        .fee strong {
          color: #172033;
          font-size: 17px;
        }

        .actions {
          display: grid;
          grid-template-columns: 1fr 1.25fr;
          gap: 8px;
        }

        .viewButton,
        .bookButton,
        .disabledButton {
          height: 38px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 10px;
          font-weight: 700;
          cursor: pointer;
        }

        .viewButton {
          border: 1px solid #d8e5f8;
          color: #1264e8;
          background: #ffffff;
        }

        .viewButton:hover {
          background: #f3f8ff;
        }

        .bookButton {
          background: #1264e8;
          color: #ffffff;
          border: 1px solid #1264e8;
        }

        .bookButton:hover {
          background: #0d55c9;
        }

        .disabledButton {
          border: 1px solid #e2e5ea;
          background: #f5f6f8;
          color: #9ba3af;
          cursor: not-allowed;
        }

        .emptyState {
          background: #ffffff;
          border: 1px solid #e4eaf1;
          border-radius: 14px;
          padding: 60px 20px;
          text-align: center;
        }

        .emptyIcon {
          width: 58px;
          height: 58px;
          border-radius: 50%;
          background: #eaf3ff;
          color: #1264e8;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 15px;
          font-size: 25px;
        }

        .emptyState h3 {
          margin: 0;
          font-size: 17px;
        }

        .emptyState p {
          color: #8994a5;
          font-size: 12px;
          margin: 7px 0 18px;
        }

        .emptyState button {
          border: 0;
          background: #1264e8;
          color: #ffffff;
          padding: 10px 17px;
          border-radius: 8px;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
        }

        @media (max-width: 1200px) {
          .doctorGrid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .filters {
            grid-template-columns: 1fr 220px;
          }

          .availableCheck {
            grid-column: 1 / -1;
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

          .filters {
            grid-template-columns: 1fr;
          }

          .doctorGrid {
            grid-template-columns: 1fr;
          }

          .resultsHeader {
            align-items: flex-start;
            gap: 12px;
          }
        }

        @media (max-width: 560px) {
          .header {
            flex-direction: column;
          }

          .profile {
            width: 100%;
          }

          .sortSelect {
            width: 150px;
          }

          .resultsHeader {
            flex-direction: column;
          }
        }
      `}</style>
    </div>
  );
}

