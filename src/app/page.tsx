"use client";

import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-white text-slate-900">
      {/* ================= HEADER ================= */}
      <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <Link href="/" className="group flex items-center gap-3">
            <SchedulaLogo />

            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
                Schedula
              </h1>
              <p className="text-[11px] font-medium text-slate-500">
                Smart Healthcare Portal
              </p>
            </div>
          </Link>

          <nav className="hidden items-center gap-7 lg:flex">
            <a
              href="#features"
              className="text-sm font-medium text-slate-600 transition hover:text-blue-600"
            >
              Features
            </a>

            <a
              href="#how-it-works"
              className="text-sm font-medium text-slate-600 transition hover:text-blue-600"
            >
              How It Works
            </a>

            <a
              href="#consultation"
              className="text-sm font-medium text-slate-600 transition hover:text-blue-600"
            >
              Consultation
            </a>

            <a
              href="#why-schedula"
              className="text-sm font-medium text-slate-600 transition hover:text-blue-600"
            >
              Why Schedula
            </a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/patient-login"
              className="rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-blue-50 hover:text-blue-700 sm:px-4"
            >
              Patient Login
            </Link>

            <Link
              href="/doctor-login"
              className="rounded-xl bg-blue-600 px-3.5 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-200 transition hover:-translate-y-0.5 hover:bg-blue-700 sm:px-5"
            >
              Doctor Login
            </Link>
          </div>
        </div>
      </header>

      {/* ================= HERO ================= */}
      <section className="relative isolate overflow-hidden bg-slate-50">
        {/* Animated live wallpaper */}
        <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute left-[-8%] top-[5%] h-72 w-72 animate-[float_9s_ease-in-out_infinite] rounded-full bg-blue-200/40 blur-3xl" />

          <div className="absolute right-[-5%] top-[10%] h-80 w-80 animate-[floatReverse_11s_ease-in-out_infinite] rounded-full bg-cyan-200/40 blur-3xl" />

          <div className="absolute bottom-[-15%] left-[30%] h-96 w-96 animate-[pulseSlow_8s_ease-in-out_infinite] rounded-full bg-indigo-100/50 blur-3xl" />

          <div className="absolute inset-0 opacity-[0.035] [background-image:linear-gradient(#2563eb_1px,transparent_1px),linear-gradient(90deg,#2563eb_1px,transparent_1px)] [background-size:45px_45px]" />
        </div>

        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 lg:grid-cols-2 lg:px-8 lg:py-24">
          {/* Hero content */}
          <div className="relative z-10">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/80 px-4 py-2 text-sm font-semibold text-blue-700 shadow-sm backdrop-blur">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-green-500" />
              </span>
              Smart & Connected Healthcare
            </div>

            <h2 className="max-w-3xl text-4xl font-black leading-[1.05] tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
              Healthcare that
              <span className="block bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 bg-clip-text text-transparent">
                moves with you.
              </span>
            </h2>

            <p className="mt-6 max-w-xl text-base leading-7 text-slate-600 sm:text-lg">
              Schedula brings patients and doctors together with smarter
              appointments, secure prescriptions, connected records and a
              seamless healthcare experience.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/patient-register"
                className="group rounded-xl bg-blue-600 px-6 py-3.5 text-center text-sm font-bold text-white shadow-xl shadow-blue-200 transition hover:-translate-y-1 hover:bg-blue-700"
              >
                Get Started as Patient
                <span className="ml-2 inline-block transition group-hover:translate-x-1">
                  →
                </span>
              </Link>

              <Link
                href="/doctor-register"
                className="rounded-xl border border-blue-200 bg-white px-6 py-3.5 text-center text-sm font-bold text-blue-700 shadow-sm transition hover:-translate-y-1 hover:bg-blue-50"
              >
                Join as Doctor
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-500">
              <span>✓ Easy Booking</span>
              <span>✓ Secure Records</span>
              <span>✓ Digital Prescriptions</span>
            </div>

            {/* Mini trust */}
            <div className="mt-9 flex items-center gap-4">
              <div className="flex -space-x-2">
                <AvatarLetter letter="D" />
                <AvatarLetter letter="P" />
                <AvatarLetter letter="S" />
                <AvatarLetter letter="M" />
              </div>

              <div>
                <p className="text-sm font-bold text-slate-800">
                  Connected care experience
                </p>
                <p className="text-xs text-slate-500">
                  Built for patients & healthcare professionals
                </p>
              </div>
            </div>
          </div>

          {/* ================= LIVE HEALTHCARE VISUAL ================= */}
          <div className="relative min-h-[510px]">
            {/* Main glow */}
            <div className="absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-300/30 blur-3xl" />

            {/* Video consultation frame */}
            <div className="absolute left-1/2 top-1/2 w-full max-w-[470px] -translate-x-1/2 -translate-y-1/2">
              <div className="relative overflow-hidden rounded-[32px] border border-white/80 bg-white/80 p-3 shadow-2xl shadow-blue-200/50 backdrop-blur-xl">
                {/* Fake video area */}
                <div className="relative h-[340px] overflow-hidden rounded-[25px] bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700">
                  {/* Decorative circles */}
                  <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-white/10" />
                  <div className="absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-cyan-300/10" />

                  {/* Top bar */}
                  <div className="relative z-10 flex items-center justify-between px-5 py-4">
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 animate-pulse rounded-full bg-green-400" />
                      <span className="text-xs font-semibold text-white">
                        Live Consultation
                      </span>
                    </div>

                    <span className="rounded-full bg-black/20 px-3 py-1 text-[10px] font-semibold text-white">
                      SECURE
                    </span>
                  </div>

                  {/* Doctor illustration */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <DoctorIllustration />
                  </div>

                  {/* Doctor information */}
                  <div className="absolute bottom-4 left-4 right-4 rounded-2xl border border-white/20 bg-black/20 p-4 backdrop-blur-md">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-bold text-white">
                          Dr. Sarah Wilson
                        </p>
                        <p className="text-xs text-blue-100">
                          General Physician
                        </p>
                      </div>

                      <div className="flex gap-2">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white">
                          🎥
                        </div>
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white">
                          🎙
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom controls */}
                <div className="flex items-center justify-between px-3 py-3">
                  <div>
                    <p className="text-xs font-semibold text-slate-800">
                      Your appointment
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Today · 10:00 AM
                    </p>
                  </div>

                  <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold text-green-600">
                    Confirmed
                  </span>
                </div>
              </div>
            </div>

            {/* Floating appointment card */}
            <div className="absolute -left-2 top-16 hidden animate-[float_6s_ease-in-out_infinite] rounded-2xl border border-white bg-white/95 p-4 shadow-xl backdrop-blur sm:block lg:-left-5">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  📅
                </div>

                <div>
                  <p className="text-xs text-slate-500">
                    Appointment
                  </p>
                  <p className="text-sm font-bold text-slate-800">
                    Confirmed
                  </p>
                  <p className="text-[10px] text-green-600">
                    Today · 10:00 AM
                  </p>
                </div>
              </div>
            </div>

            {/* Prescription card */}
            <div className="absolute -right-2 bottom-20 hidden animate-[floatReverse_7s_ease-in-out_infinite] rounded-2xl border border-white bg-white/95 p-4 shadow-xl backdrop-blur sm:block lg:-right-5">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  💊
                </div>

                <div>
                  <p className="text-xs text-slate-500">
                    Prescription
                  </p>
                  <p className="text-sm font-bold text-slate-800">
                    Available
                  </p>
                  <p className="text-[10px] text-blue-600">
                    View prescription →
                  </p>
                </div>
              </div>
            </div>

            {/* Heart/pulse badge */}
            <div className="absolute bottom-5 left-5 flex h-14 w-14 animate-[pulseSlow_4s_ease-in-out_infinite] items-center justify-center rounded-2xl border border-white bg-white shadow-xl sm:left-10">
              <div className="relative text-2xl text-red-500">
                ♥
                <div className="absolute -bottom-1 left-1/2 h-1 w-7 -translate-x-1/2 animate-pulse rounded-full bg-red-200" />
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="mx-auto max-w-7xl px-5 pb-12 lg:px-8">
          <div className="grid overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg shadow-slate-100 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard value="24/7" label="Healthcare Access" />
            <StatCard value="100%" label="Connected Workflow" />
            <StatCard value="1 Portal" label="Patients & Doctors" />
            <StatCard value="Secure" label="Health Information" />
          </div>
        </div>
      </section>

      {/* ================= PROMO BANNER ================= */}
      <section className="bg-white px-5 py-8 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-600 p-7 shadow-2xl shadow-blue-200 sm:p-9">
            <div className="absolute -right-16 -top-24 h-64 w-64 rounded-full bg-white/10" />
            <div className="absolute -bottom-28 right-40 h-72 w-72 rounded-full bg-cyan-300/10" />

            <div className="relative z-10 flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <div className="mb-3 inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-white">
                  SCHEDULA HEALTHCARE
                </div>

                <h3 className="text-2xl font-extrabold text-white sm:text-3xl">
                  Your health journey deserves a smarter platform.
                </h3>

                <p className="mt-2 text-sm leading-6 text-blue-100 sm:text-base">
                  Find doctors, schedule consultations and keep your
                  healthcare information organized in one place.
                </p>
              </div>

              <Link
                href="/patient-register"
                className="shrink-0 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-blue-700 shadow-lg transition hover:-translate-y-1 hover:bg-blue-50"
              >
                Start Your Journey →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ================= FEATURES ================= */}
      <section id="features" className="bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-blue-600">
              Everything connected
            </p>

            <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
              One portal for better healthcare
            </h2>

            <p className="mt-4 leading-7 text-slate-500">
              From discovering a doctor to managing prescriptions, Schedula
              keeps every important step connected.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <FeatureCard
              icon="📅"
              title="Easy Appointments"
              text="Book, reschedule and cancel appointments with a simple workflow."
            />

            <FeatureCard
              icon="👨‍⚕️"
              title="Find Doctors"
              text="Discover doctors and select appointment slots that work for you."
            />

            <FeatureCard
              icon="💊"
              title="Digital Prescriptions"
              text="Access prescriptions and treatment instructions after consultations."
            />

            <FeatureCard
              icon="🔔"
              title="Smart Notifications"
              text="Stay informed when appointments are confirmed, changed or cancelled."
            />

            <FeatureCard
              icon="🩺"
              title="Connected Care"
              text="Keep your appointment and treatment journey connected."
            />

            <FeatureCard
              icon="📄"
              title="Health Documents"
              text="Keep important healthcare documents available in your portal."
            />

            <FeatureCard
              icon="🎥"
              title="Online Consultation"
              text="Be ready for secure virtual healthcare experiences."
            />

            <FeatureCard
              icon="🔐"
              title="Privacy First"
              text="Your healthcare experience is designed around secure access."
            />
          </div>
        </div>
      </section>

      {/* ================= CONSULTATION ================= */}
      <section
        id="consultation"
        className="relative overflow-hidden bg-slate-50 py-16 lg:py-20"
      >
        <div className="absolute left-0 top-0 h-72 w-72 rounded-full bg-blue-100/50 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 lg:grid-cols-2 lg:px-8">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-green-50 px-4 py-2 text-xs font-bold text-green-700">
              <span className="h-2 w-2 animate-pulse rounded-full bg-green-500" />
              READY FOR CONNECTED CARE
            </div>

            <h2 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
              From appointment to consultation,
              <span className="block text-blue-600">
                everything stays connected.
              </span>
            </h2>

            <p className="mt-5 max-w-xl leading-7 text-slate-500">
              Schedula creates a smoother experience between patients and
              doctors. Book an appointment, receive updates, complete the
              consultation and access your prescription.
            </p>

            <div className="mt-7 space-y-4">
              <JourneyItem
                number="01"
                title="Book your appointment"
                text="Choose your doctor and available appointment slot."
              />

              <JourneyItem
                number="02"
                title="Doctor confirms"
                text="Receive appointment updates directly in your portal."
              />

              <JourneyItem
                number="03"
                title="Complete consultation"
                text="Your treatment and prescription stay connected."
              />
            </div>
          </div>

          {/* Medical interface visual */}
          <div className="relative">
            <div className="rounded-[30px] border border-slate-200 bg-white p-4 shadow-2xl shadow-blue-100">
              <div className="rounded-2xl bg-slate-50 p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-400">
                      TODAY'S CARE
                    </p>
                    <h3 className="mt-1 text-lg font-extrabold text-slate-900">
                      Your Health Timeline
                    </h3>
                  </div>

                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
                    ✓
                  </div>
                </div>

                <div className="mt-7 space-y-4">
                  <TimelineCard
                    icon="📅"
                    title="Appointment Confirmed"
                    text="Dr. Sarah Wilson · 10:00 AM"
                    status="Completed"
                  />

                  <TimelineCard
                    icon="🎥"
                    title="Online Consultation"
                    text="Secure video consultation"
                    status="Ready"
                  />

                  <TimelineCard
                    icon="💊"
                    title="Prescription Added"
                    text="2 medicines · Follow-up in 7 days"
                    status="Available"
                  />
                </div>
              </div>
            </div>

            <div className="absolute -bottom-5 -right-4 hidden rounded-2xl border border-slate-100 bg-white p-4 shadow-xl sm:block">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-50 text-green-600">
                  ✓
                </div>
                <div>
                  <p className="text-[10px] text-slate-400">
                    CARE STATUS
                  </p>
                  <p className="text-sm font-bold text-slate-800">
                    Everything connected
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= PATIENT / DOCTOR ================= */}
      <section id="why-schedula" className="bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="text-center">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-blue-600">
              Built for everyone
            </p>

            <h2 className="mt-3 text-3xl font-black text-slate-900 sm:text-4xl">
              One platform. Two connected experiences.
            </h2>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            <AudienceCard
              type="Patient"
              icon="🧑‍💼"
              title="Healthcare made simpler for patients"
              text="Find doctors, book appointments, track your treatment journey and access prescriptions from your personal portal."
              points={[
                "Find and choose doctors",
                "Book available slots",
                "Track appointments",
                "Access prescriptions",
              ]}
              href="/patient-register"
            />

            <AudienceCard
              type="Doctor"
              icon="🧑‍⚕️"
              title="A smarter workflow for doctors"
              text="Manage appointments, patient information, availability and prescriptions from one professional dashboard."
              points={[
                "Manage appointments",
                "Set availability",
                "Manage prescriptions",
                "Stay connected with patients",
              ]}
              href="/doctor-register"
            />
          </div>
        </div>
      </section>

      {/* ================= HOW IT WORKS ================= */}
      <section id="how-it-works" className="bg-slate-50 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-blue-600">
              Simple process
            </p>

            <h2 className="mt-3 text-3xl font-black text-slate-900 sm:text-4xl">
              How Schedula works
            </h2>

            <p className="mt-4 leading-7 text-slate-500">
              A simple healthcare journey designed to keep patients and
              doctors connected.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            <StepCard
              number="01"
              title="Create your account"
              text="Register as a patient or doctor and securely access your portal."
            />

            <StepCard
              number="02"
              title="Connect & book"
              text="Patients can find doctors and book available appointment slots."
            />

            <StepCard
              number="03"
              title="Manage your care"
              text="Appointments, prescriptions, notifications and records stay connected."
            />
          </div>

          {/* Connection line */}
          <div className="mt-12 hidden items-center justify-center md:flex">
            <div className="flex items-center gap-3 text-sm font-semibold text-slate-400">
              <span className="h-2 w-2 rounded-full bg-blue-500" />
              Patient
              <span className="h-px w-16 bg-blue-200" />
              <span className="rounded-full bg-blue-600 px-4 py-2 text-white">
                Schedula
              </span>
              <span className="h-px w-16 bg-blue-200" />
              Doctor
              <span className="h-2 w-2 rounded-full bg-indigo-500" />
            </div>
          </div>
        </div>
      </section>

      {/* ================= FINAL CTA ================= */}
      <section className="relative overflow-hidden bg-blue-700">
        <div className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-white/10" />
        <div className="absolute -bottom-32 -right-20 h-96 w-96 rounded-full bg-cyan-300/10" />

        <div className="relative mx-auto max-w-7xl px-5 py-16 text-center lg:px-8 lg:py-20">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 text-3xl backdrop-blur">
            🩺
          </div>

          <h2 className="mt-6 text-3xl font-black text-white sm:text-4xl">
            Ready to manage healthcare better?
          </h2>

          <p className="mx-auto mt-4 max-w-2xl leading-7 text-blue-100">
            Join Schedula and experience a simpler, smarter and more
            connected healthcare journey.
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/patient-register"
              className="rounded-xl bg-white px-7 py-3.5 font-bold text-blue-700 shadow-xl transition hover:-translate-y-1 hover:bg-blue-50"
            >
              Create Patient Account
            </Link>

            <Link
              href="/doctor-register"
              className="rounded-xl border border-blue-400 bg-blue-600 px-7 py-3.5 font-bold text-white transition hover:-translate-y-1 hover:bg-blue-800"
            >
              Register as Doctor
            </Link>
          </div>
        </div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
          <div className="grid gap-8 md:grid-cols-3">
            <div>
              <div className="flex items-center gap-3">
                <SchedulaLogo small />

                <div>
                  <p className="font-extrabold text-slate-900">
                    Schedula
                  </p>
                  <p className="text-[10px] text-slate-500">
                    Smart Healthcare Portal
                  </p>
                </div>
              </div>

              <p className="mt-4 max-w-sm text-sm leading-6 text-slate-500">
                Connecting patients and doctors through a smarter healthcare
                experience.
              </p>
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-900">
                For Patients
              </h3>

              <div className="mt-4 space-y-3 text-sm text-slate-500">
                <Link
                  href="/patient-login"
                  className="block transition hover:text-blue-600"
                >
                  Patient Login
                </Link>

                <Link
                  href="/patient-register"
                  className="block transition hover:text-blue-600"
                >
                  Patient Registration
                </Link>

                <a
                  href="#features"
                  className="block transition hover:text-blue-600"
                >
                  Features
                </a>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-900">
                For Doctors
              </h3>

              <div className="mt-4 space-y-3 text-sm text-slate-500">
                <Link
                  href="/doctor-login"
                  className="block transition hover:text-blue-600"
                >
                  Doctor Login
                </Link>

                <Link
                  href="/doctor-register"
                  className="block transition hover:text-blue-600"
                >
                  Doctor Registration
                </Link>

                <a
                  href="#how-it-works"
                  className="block transition hover:text-blue-600"
                >
                  How It Works
                </a>
              </div>
            </div>
          </div>

          <div className="mt-9 flex flex-col gap-3 border-t border-slate-100 pt-6 text-center text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:text-left">
            <p>© 2026 Schedula. All rights reserved.</p>

            <div className="flex justify-center gap-5">
              <span>Privacy</span>
              <span>Terms</span>
              <span>Support</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Animation keyframes */}
      <style jsx>{`
        @keyframes float {
          0%,
          100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-12px);
          }
        }

        @keyframes floatReverse {
          0%,
          100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(12px);
          }
        }

        @keyframes pulseSlow {
          0%,
          100% {
            transform: scale(1);
            opacity: 1;
          }
          50% {
            transform: scale(1.04);
            opacity: 0.88;
          }
        }
      `}</style>
    </main>
  );
}

/* ================= LOGO ================= */

function SchedulaLogo({ small = false }: { small?: boolean }) {
  const size = small ? "h-9 w-9" : "h-11 w-11";

  return (
    <div
      className={`group relative flex ${size} shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 via-blue-600 to-indigo-600 shadow-lg shadow-blue-200 transition duration-300 hover:scale-105`}
    >
      <div className="absolute inset-0 bg-white/10" />

      <svg
        width={small ? "21" : "25"}
        height={small ? "21" : "25"}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative"
      >
        <rect
          x="5"
          y="7"
          width="22"
          height="20"
          rx="5"
          stroke="white"
          strokeWidth="2"
        />

        <path
          d="M10 5V10M22 5V10M5 13H27"
          stroke="white"
          strokeWidth="2"
          strokeLinecap="round"
        />

        <path
          d="M16 16V24M12 20H20"
          stroke="white"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        <circle cx="10" cy="17" r="1" fill="white" />
        <circle cx="22" cy="17" r="1" fill="white" />
      </svg>
    </div>
  );
}

/* ================= DOCTOR ILLUSTRATION ================= */

function DoctorIllustration() {
  return (
    <div className="relative h-full w-full">
      {/* Glow */}
      <div className="absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/10 blur-2xl" />

      {/* Doctor */}
      <div className="absolute left-1/2 top-[42%] -translate-x-1/2 -translate-y-1/2">
        {/* Head */}
        <div className="mx-auto h-24 w-24 rounded-full bg-[#f3c7a8] shadow-lg">
          {/* Hair */}
          <div className="absolute left-1/2 top-[-5px] h-12 w-24 -translate-x-1/2 rounded-t-full bg-slate-900" />

          {/* Eyes */}
          <div className="absolute left-7 top-12 h-2 w-2 rounded-full bg-slate-800" />
          <div className="absolute right-7 top-12 h-2 w-2 rounded-full bg-slate-800" />

          {/* Mask */}
          <div className="absolute bottom-4 left-1/2 h-7 w-14 -translate-x-1/2 rounded-lg bg-white/90 shadow-sm" />
        </div>

        {/* Body / Coat */}
        <div className="relative mx-auto mt-[-2px] h-44 w-48 rounded-t-[65px] bg-white shadow-xl">
          {/* Shirt */}
          <div className="absolute left-1/2 top-0 h-28 w-20 -translate-x-1/2 bg-blue-50" />

          {/* Stethoscope */}
          <div className="absolute left-1/2 top-10 h-20 w-14 -translate-x-1/2 rounded-b-full border-2 border-slate-300 border-t-0" />

          <div className="absolute bottom-6 left-1/2 h-5 w-5 -translate-x-1/2 rounded-full bg-slate-300" />

          {/* Pocket */}
          <div className="absolute right-7 top-14 h-12 w-10 rounded-b-lg border border-slate-200" />

          {/* Medical cross */}
          <div className="absolute left-7 top-14 flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-lg font-bold text-white">
            +
          </div>
        </div>
      </div>

      {/* Floating medical circles */}
      <div className="absolute left-[18%] top-[28%] flex h-12 w-12 animate-[float_5s_ease-in-out_infinite] items-center justify-center rounded-2xl bg-white/15 text-xl shadow-lg backdrop-blur">
        🩺
      </div>

      <div className="absolute right-[17%] top-[32%] flex h-12 w-12 animate-[floatReverse_6s_ease-in-out_infinite] items-center justify-center rounded-2xl bg-white/15 text-xl shadow-lg backdrop-blur">
        ❤️
      </div>

      <div className="absolute bottom-[28%] left-[17%] flex h-12 w-12 animate-[floatReverse_7s_ease-in-out_infinite] items-center justify-center rounded-2xl bg-white/15 text-xl shadow-lg backdrop-blur">
        +
      </div>
    </div>
  );
}

/* ================= COMPONENTS ================= */

function AvatarLetter({ letter }: { letter: string }) {
  return (
    <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-blue-100 text-xs font-bold text-blue-700">
      {letter}
    </div>
  );
}

function StatCard({
  value,
  label,
}: {
  value: string;
  label: string;
}) {
  return (
    <div className="border-b border-slate-100 p-6 text-center last:border-0 sm:border-r sm:last:border-r-0 lg:border-b-0">
      <p className="text-2xl font-black text-blue-600">{value}</p>
      <p className="mt-1 text-xs font-medium text-slate-500">
        {label}
      </p>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  text,
}: {
  icon: string;
  title: string;
  text: string;
}) {
  return (
    <div className="group rounded-2xl border border-slate-200 bg-white p-6 transition duration-300 hover:-translate-y-2 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-100/60">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-xl transition duration-300 group-hover:scale-110 group-hover:bg-blue-100">
        {icon}
      </div>

      <h3 className="mt-5 font-extrabold text-slate-900">
        {title}
      </h3>

      <p className="mt-2 text-sm leading-6 text-slate-500">
        {text}
      </p>

      <div className="mt-4 text-xs font-bold text-blue-600 opacity-0 transition group-hover:opacity-100">
        Learn more →
      </div>
    </div>
  );
}

function StepCard({
  number,
  title,
  text,
}: {
  number: string;
  title: string;
  text: string;
}) {
  return (
    <div className="group relative rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-2 hover:border-blue-200 hover:shadow-xl">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-sm font-black text-white shadow-lg shadow-blue-200 transition group-hover:scale-110">
        {number}
      </div>

      <h3 className="mt-6 text-lg font-extrabold text-slate-900">
        {title}
      </h3>

      <p className="mt-2 text-sm leading-6 text-slate-500">
        {text}
      </p>
    </div>
  );
}

function JourneyItem({
  number,
  title,
  text,
}: {
  number: string;
  title: string;
  text: string;
}) {
  return (
    <div className="flex gap-4">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-xs font-black text-white">
        {number}
      </div>

      <div>
        <h3 className="font-bold text-slate-900">{title}</h3>
        <p className="mt-1 text-sm leading-6 text-slate-500">
          {text}
        </p>
      </div>
    </div>
  );
}

function TimelineCard({
  icon,
  title,
  text,
  status,
}: {
  icon: string;
  title: string;
  text: string;
  status: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-lg">
        {icon}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold text-slate-800">
          {title}
        </p>

        <p className="mt-1 truncate text-xs text-slate-500">
          {text}
        </p>
      </div>

      <span className="rounded-full bg-green-50 px-2.5 py-1 text-[10px] font-bold text-green-600">
        {status}
      </span>
    </div>
  );
}

function AudienceCard({
  type,
  icon,
  title,
  text,
  points,
  href,
}: {
  type: string;
  icon: string;
  title: string;
  text: string;
  points: string[];
  href: string;
}) {
  return (
    <div className="group relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-2 hover:border-blue-200 hover:shadow-2xl hover:shadow-blue-100/50 sm:p-9">
      <div className="absolute right-[-40px] top-[-40px] h-32 w-32 rounded-full bg-blue-50 transition group-hover:scale-150" />

      <div className="relative">
        <div className="flex items-center justify-between">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-2xl">
            {icon}
          </div>

          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-500">
            For {type}s
          </span>
        </div>

        <h3 className="mt-7 text-2xl font-black text-slate-900">
          {title}
        </h3>

        <p className="mt-3 leading-7 text-slate-500">
          {text}
        </p>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {points.map((point) => (
            <div
              key={point}
              className="flex items-center gap-2 text-sm font-medium text-slate-700"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-green-50 text-xs font-bold text-green-600">
                ✓
              </span>
              {point}
            </div>
          ))}
        </div>

        <Link
          href={href}
          className="mt-7 inline-flex items-center rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
        >
          Get Started
          <span className="ml-2">→</span>
        </Link>
      </div>
    </div>
  );
}