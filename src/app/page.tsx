"use client";

import Link from "next/link";
import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

/* =========================================================
   TYPES
========================================================= */

type ChatMessage = {
  id: number;
  sender: "bot" | "user";
  text: string;
};

type SpeechRecognitionType = any;

/* =========================================================
   SCHEDULA CHATBOT KNOWLEDGE
========================================================= */

const schedulaKnowledge = [
  {
    keywords: [
      "what is schedula",
      "what's schedula",
      "schedula",
      "about schedula",
    ],
    answer:
      "Schedula is a smart healthcare portal that connects patients and doctors. Patients can find doctors, book appointments, manage their healthcare journey and access prescriptions, while doctors can manage appointments, availability, patients and prescriptions.",
  },
  {
    keywords: [
      "book appointment",
      "book an appointment",
      "appointment book",
      "how to book",
      "booking appointment",
      "schedule appointment",
    ],
    answer:
      "To book an appointment, register or login as a patient, open Find Doctor, choose a doctor, select an available appointment slot and confirm your booking.",
  },
  {
    keywords: [
      "find doctor",
      "search doctor",
      "find a doctor",
      "doctor search",
      "doctors",
    ],
    answer:
      "You can find doctors from the Find Doctor section of the patient portal. You can explore available doctors and select the doctor that best matches your healthcare needs.",
  },
  {
    keywords: [
      "cancel appointment",
      "cancel an appointment",
      "appointment cancellation",
      "cancel booking",
    ],
    answer:
      "You can cancel an appointment from your Appointments section. Select the appointment you want to cancel and use the cancellation option available for that appointment.",
  },
  {
    keywords: [
      "reschedule",
      "reschedule appointment",
      "change appointment",
      "change booking",
    ],
    answer:
      "If rescheduling is available for your appointment, you can select the appointment and choose another available date or time slot.",
  },
  {
    keywords: [
      "upcoming appointment",
      "upcoming appointments",
      "see appointments",
      "my appointments",
      "appointment status",
    ],
    answer:
      "Patients can view their upcoming, completed and cancelled appointments from the Appointments section of the patient dashboard.",
  },
  {
    keywords: [
      "prescription",
      "prescriptions",
      "view prescription",
      "download prescription",
      "prescription pdf",
    ],
    answer:
      "After a completed consultation, the doctor can add a prescription. Patients can view their prescription and download the prescription PDF from the appropriate appointment or prescription section.",
  },
  {
    keywords: [
      "doctor register",
      "register as doctor",
      "doctor registration",
      "join as doctor",
    ],
    answer:
      "Doctors can register using the Doctor Registration option on Schedula. After registration and login, doctors can access their professional dashboard.",
  },
  {
    keywords: [
      "patient register",
      "register as patient",
      "patient registration",
      "create patient account",
    ],
    answer:
      "Patients can create an account using the Patient Registration option. After registration, they can login and access the patient dashboard.",
  },
  {
    keywords: [
      "doctor dashboard",
      "doctor portal",
      "doctor can do",
      "doctor features",
    ],
    answer:
      "The doctor dashboard allows doctors to manage appointments, patients, availability, prescriptions and their professional profile.",
  },
  {
    keywords: [
      "patient dashboard",
      "patient portal",
      "patient features",
      "patient can do",
    ],
    answer:
      "The patient dashboard provides access to Find Doctor, Book, Appointments, My Doctors, Prescriptions, Medical Records, Notifications and Profile.",
  },
  {
    keywords: [
      "availability",
      "doctor availability",
      "available slots",
      "appointment slots",
    ],
    answer:
      "Doctors can manage their availability and create appointment slots from the Availability section of the doctor dashboard. Patients can then see available slots while booking.",
  },
  {
    keywords: [
      "online consultation",
      "video consultation",
      "online appointment",
      "virtual consultation",
    ],
    answer:
      "Schedula supports the workflow for online consultations. Depending on the doctor's available consultation mode, patients can select an online consultation option when booking.",
  },
  {
    keywords: [
      "medical records",
      "medical record",
      "health records",
      "health information",
    ],
    answer:
      "Patients can keep track of important healthcare information through the Medical Records section of their patient portal.",
  },
  {
    keywords: [
      "profile",
      "update profile",
      "edit profile",
      "change personal information",
    ],
    answer:
      "You can manage your personal and account information from your Profile section. Doctors can also manage professional information such as specialization, qualification, clinic and consultation details.",
  },
  {
    keywords: [
      "notification",
      "notifications",
      "appointment notification",
      "updates",
    ],
    answer:
      "Schedula can provide notifications related to important appointment and healthcare workflow updates, helping patients and doctors stay informed.",
  },
  {
    keywords: [
      "clinic",
      "clinic location",
      "doctor location",
      "hospital location",
      "google map",
      "maps",
    ],
    answer:
      "Doctors can add their clinic or hospital information to their professional profile. The clinic location can be displayed on Google Maps so patients can understand where the doctor practices.",
  },
  {
    keywords: [
      "how does schedula work",
      "how schedula works",
      "how it works",
    ],
    answer:
      "Schedula connects the complete healthcare workflow: patients create an account, find a doctor, book a slot, receive appointment updates, complete the consultation and access their prescription.",
  },
  {
    keywords: [
      "secure",
      "privacy",
      "safe",
      "security",
    ],
    answer:
      "Schedula is designed around controlled portal access and a connected healthcare workflow. Patients and doctors use their respective accounts to access the features available to them.",
  },
];

/* =========================================================
   SUGGESTED QUESTIONS
========================================================= */

const suggestedQuestions = [
  "What is Schedula?",
  "How do I book an appointment?",
  "How can I find a doctor?",
  "How do I cancel an appointment?",
  "How can I view my prescription?",
  "What can doctors do on Schedula?",
  "What can patients do on Schedula?",
  "How does Schedula work?",
];

/* =========================================================
   CHAT ANSWER ENGINE
========================================================= */

function getSchedulaAnswer(question: string): string {
  const normalized = question
    .toLowerCase()
    .replace(/[?!.,]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!normalized) {
    return "Please type a question and I will be happy to help.";
  }

  let bestMatch:
    | {
        score: number;
        answer: string;
      }
    | null = null;

  for (const item of schedulaKnowledge) {
    let score = 0;

    for (const keyword of item.keywords) {
      if (normalized.includes(keyword)) {
        score += keyword.length + 10;
      }

      const keywordWords = keyword.split(" ");

      for (const word of keywordWords) {
        if (
          word.length > 3 &&
          normalized.includes(word)
        ) {
          score += 2;
        }
      }
    }

    if (
      !bestMatch ||
      score > bestMatch.score
    ) {
      bestMatch = {
        score,
        answer: item.answer,
      };
    }
  }

  if (bestMatch && bestMatch.score >= 5) {
    return bestMatch.answer;
  }

  return (
    "I can help you with Schedula-related questions such as booking appointments, finding doctors, managing appointments, prescriptions, doctor availability, patient and doctor dashboards, profiles, medical records and online consultations. Try asking me something like “How do I book an appointment?”"
  );
}

/* =========================================================
   MAIN HOME PAGE
========================================================= */

export default function HomePage() {
  const [chatOpen, setChatOpen] =
    useState(false);

  const [input, setInput] =
    useState("");

  const [messages, setMessages] =
    useState<ChatMessage[]>([
      {
        id: 1,
        sender: "bot",
        text:
          "Hi! 👋 I'm Schedula Assistant. I can help you understand appointments, doctors, prescriptions, dashboards and other Schedula features. How can I help you?",
      },
    ]);

  const [isTyping, setIsTyping] =
    useState(false);

  const [isListening, setIsListening] =
    useState(false);

  const [isSpeaking, setIsSpeaking] =
    useState(false);

  const messagesEndRef =
    useRef<HTMLDivElement>(null);

  const recognitionRef =
    useRef<SpeechRecognitionType>(null);

  const messageIdRef =
    useRef(10);

  /* =======================================================
     AUTO SCROLL
  ======================================================= */

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [
    messages,
    isTyping,
  ]);

  /* =======================================================
     SEND MESSAGE
  ======================================================= */

  const sendMessage = (
    question?: string
  ) => {
    const text =
      question !== undefined
        ? question
        : input.trim();

    if (!text) return;

    const userMessage: ChatMessage = {
      id: messageIdRef.current++,
      sender: "user",
      text,
    };

    setMessages((prev) => [
      ...prev,
      userMessage,
    ]);

    setInput("");
    setIsTyping(true);

    const answer =
      getSchedulaAnswer(text);

    setTimeout(() => {
      const botMessage: ChatMessage = {
        id: messageIdRef.current++,
        sender: "bot",
        text: answer,
      };

      setMessages((prev) => [
        ...prev,
        botMessage,
      ]);

      setIsTyping(false);
    }, 700);
  };

  /* =======================================================
     ENTER KEY
  ======================================================= */

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Enter") {
      e.preventDefault();
      sendMessage();
    }
  };

  /* =======================================================
     VOICE INPUT
  ======================================================= */

  const startVoiceInput = () => {
    if (typeof window === "undefined") {
      return;
    }

    /*
      TypeScript does not include the Web Speech API
      properties on the standard Window type.

      So we safely extend Window only here.
    */
    const browserWindow = window as typeof window & {
      SpeechRecognition?: new () => SpeechRecognitionType;
      webkitSpeechRecognition?: new () => SpeechRecognitionType;
    };

    const SpeechRecognitionAPI =
      browserWindow.SpeechRecognition ||
      browserWindow.webkitSpeechRecognition;

    if (!SpeechRecognitionAPI) {
      alert(
        "Voice input is not supported in this browser. Please use Google Chrome."
      );
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const recognition =
      new SpeechRecognitionAPI();

    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.continuous = false;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (
      event: any
    ) => {
      const transcript =
        event?.results?.[0]?.[0]?.transcript ||
        "";

      if (transcript) {
        setInput(transcript);
      }

      setIsListening(false);
    };

    recognition.onerror = () => {
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current =
      recognition;

    try {
      recognition.start();
    } catch (error) {
      console.error(
        "Speech recognition error:",
        error
      );

      setIsListening(false);
    }
  };

  /* =======================================================
     TEXT TO SPEECH
  ======================================================= */

  const speakAnswer = (
    text: string
  ) => {
    if (
      typeof window === "undefined" ||
      !window.speechSynthesis
    ) {
      return;
    }

    window.speechSynthesis.cancel();

    const speech =
      new SpeechSynthesisUtterance(
        text
      );

    speech.lang = "en-US";
    speech.rate = 0.95;
    speech.pitch = 1;

    speech.onstart = () => {
      setIsSpeaking(true);
    };

    speech.onend = () => {
      setIsSpeaking(false);
    };

    speech.onerror = () => {
      setIsSpeaking(false);
    };

    window.speechSynthesis.speak(
      speech
    );
  };

  /* =======================================================
     RANDOM SUGGESTIONS
  ======================================================= */

  const randomQuestions = useMemo(() => {
    const shuffled = [
      ...suggestedQuestions,
    ].sort(
      () => Math.random() - 0.5
    );

    return shuffled.slice(0, 4);
  }, [chatOpen]);

  return (
    <main className="min-h-screen overflow-hidden bg-white text-slate-900">

      {/* ================= HEADER ================= */}

      <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">

          <Link
            href="/"
            className="group flex items-center gap-3"
          >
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

        <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">

          <div className="absolute left-[-8%] top-[5%] h-72 w-72 animate-[float_9s_ease-in-out_infinite] rounded-full bg-blue-200/40 blur-3xl" />

          <div className="absolute right-[-5%] top-[10%] h-80 w-80 animate-[floatReverse_11s_ease-in-out_infinite] rounded-full bg-cyan-200/40 blur-3xl" />

          <div className="absolute bottom-[-15%] left-[30%] h-96 w-96 animate-[pulseSlow_8s_ease-in-out_infinite] rounded-full bg-indigo-100/50 blur-3xl" />

          <div className="absolute inset-0 opacity-[0.035] [background-image:linear-gradient(#2563eb_1px,transparent_1px),linear-gradient(90deg,#2563eb_1px,transparent_1px)] [background-size:45px_45px]" />

        </div>

        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 lg:grid-cols-2 lg:px-8 lg:py-24">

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

          {/* ================= HERO VISUAL ================= */}

          <div className="relative min-h-[510px]">

            <div className="absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-300/30 blur-3xl" />

            <div className="absolute left-1/2 top-1/2 w-full max-w-[470px] -translate-x-1/2 -translate-y-1/2">

              <div className="relative overflow-hidden rounded-[32px] border border-white/80 bg-white/80 p-3 shadow-2xl shadow-blue-200/50 backdrop-blur-xl">

                <div className="relative h-[340px] overflow-hidden rounded-[25px] bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700">

                  <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-white/10" />

                  <div className="absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-cyan-300/10" />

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

                  <div className="absolute inset-0 flex items-center justify-center">
                    <DoctorIllustration />
                  </div>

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

            <div className="absolute bottom-5 left-5 flex h-14 w-14 animate-[pulseSlow_4s_ease-in-out_infinite] items-center justify-center rounded-2xl border border-white bg-white shadow-xl sm:left-10">

              <div className="relative text-2xl text-red-500">
                ♥
              </div>

            </div>

          </div>
        </div>

        {/* ================= STATS ================= */}

        <div className="mx-auto max-w-7xl px-5 pb-12 lg:px-8">

          <div className="grid overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg shadow-slate-100 sm:grid-cols-2 lg:grid-cols-4">

            <StatCard
              value="24/7"
              label="Healthcare Access"
            />

            <StatCard
              value="100%"
              label="Connected Workflow"
            />

            <StatCard
              value="1 Portal"
              label="Patients & Doctors"
            />

            <StatCard
              value="Secure"
              label="Health Information"
            />

          </div>
        </div>
      </section>

      {/* ================= PROMO ================= */}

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

      <section
        id="features"
        className="bg-white py-16 lg:py-20"
      >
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

      {/* ================= WHY SCHEDULA ================= */}

      <section
        id="why-schedula"
        className="bg-white py-16 lg:py-20"
      >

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

      <section
        id="how-it-works"
        className="bg-slate-50 py-16 lg:py-20"
      >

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

      {/* ================= CTA ================= */}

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

            <p>
              © 2026 Schedula. All rights reserved.
            </p>

            <div className="flex justify-center gap-5">
              <span>Privacy</span>
              <span>Terms</span>
              <span>Support</span>
            </div>

          </div>
        </div>
      </footer>

      {/* =====================================================
          FLOATING AI CHATBOT
      ===================================================== */}

      <div className="fixed bottom-5 right-5 z-[100]">

        {/* ================= CHAT WINDOW ================= */}

        {chatOpen && (
          <div className="mb-3 flex w-[calc(100vw-32px)] max-w-[390px] flex-col overflow-hidden rounded-[25px] border border-blue-100 bg-white shadow-2xl shadow-blue-200/60">

            {/* CHAT HEADER */}

            <div className="relative overflow-hidden bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-600 px-4 py-4 text-white">

              <div className="absolute -right-10 -top-14 h-32 w-32 rounded-full bg-white/10" />

              <div className="relative flex items-center justify-between">

                <div className="flex items-center gap-3">

                  <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl border border-white/20 bg-white/15 text-xl shadow-lg backdrop-blur">

                    👨‍⚕️

                    <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-blue-600 bg-green-400" />

                  </div>

                  <div>

                    <p className="text-sm font-extrabold">
                      Schedula Assistant
                    </p>

                    <div className="mt-0.5 flex items-center gap-1.5">

                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-green-300" />

                      <span className="text-[10px] text-blue-100">
                        Online · Ready to help
                      </span>

                    </div>

                  </div>

                </div>

                <button
                  type="button"
                  onClick={() =>
                    setChatOpen(false)
                  }
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-lg transition hover:bg-white/20"
                >
                  ×
                </button>

              </div>

            </div>

            {/* CHAT BODY */}

            <div className="h-[390px] overflow-y-auto bg-[#f7faff] px-3 py-4">

              {/* WELCOME SUGGESTIONS */}

              {messages.length === 1 && (
                <div className="mb-4">

                  <p className="mb-2 px-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Try asking
                  </p>

                  <div className="grid gap-2">

                    {randomQuestions.map(
                      (question) => (
                        <button
                          key={question}
                          type="button"
                          onClick={() =>
                            sendMessage(
                              question
                            )
                          }
                          className="rounded-xl border border-blue-100 bg-white px-3 py-2.5 text-left text-xs font-semibold text-slate-600 shadow-sm transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                        >
                          💡 {question}
                        </button>
                      )
                    )}

                  </div>
                </div>
              )}

              {/* MESSAGES */}

              <div className="space-y-3">

                {messages.map(
                  (message) => (
                    <div
                      key={message.id}
                      className={`flex ${
                        message.sender ===
                        "user"
                          ? "justify-end"
                          : "justify-start"
                      }`}
                    >

                      {message.sender ===
                        "bot" && (
                        <div className="mr-2 mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-sm">
                          👨‍⚕️
                        </div>
                      )}

                      <div
                        className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs leading-5 ${
                          message.sender ===
                          "user"
                            ? "rounded-br-md bg-blue-600 text-white shadow-md shadow-blue-100"
                            : "rounded-bl-md border border-blue-100 bg-white text-slate-600 shadow-sm"
                        }`}
                      >
                        {message.text}

                        {message.sender ===
                          "bot" && (
                          <button
                            type="button"
                            onClick={() =>
                              speakAnswer(
                                message.text
                              )
                            }
                            className="mt-2 flex items-center gap-1 text-[10px] font-bold text-blue-500 hover:text-blue-700"
                          >
                            🔊 Listen
                          </button>
                        )}
                      </div>

                    </div>
                  )
                )}

                {/* TYPING */}

                {isTyping && (
                  <div className="flex items-center gap-2">

                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-100 text-sm">
                      👨‍⚕️
                    </div>

                    <div className="flex items-center gap-1 rounded-2xl rounded-bl-md border border-blue-100 bg-white px-4 py-3 shadow-sm">

                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-blue-400 [animation-delay:-0.3s]" />

                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-blue-400 [animation-delay:-0.15s]" />

                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-blue-400" />

                    </div>

                  </div>
                )}

                <div ref={messagesEndRef} />

              </div>
            </div>

            {/* QUICK QUESTIONS */}

            <div className="border-t border-slate-100 bg-white px-3 py-2">

              <div className="flex gap-2 overflow-x-auto pb-1">

                <button
                  type="button"
                  onClick={() =>
                    sendMessage(
                      "How do I book an appointment?"
                    )
                  }
                  className="shrink-0 rounded-full bg-blue-50 px-3 py-1.5 text-[10px] font-bold text-blue-600 hover:bg-blue-100"
                >
                  Book appointment
                </button>

                <button
                  type="button"
                  onClick={() =>
                    sendMessage(
                      "How can I find a doctor?"
                    )
                  }
                  className="shrink-0 rounded-full bg-blue-50 px-3 py-1.5 text-[10px] font-bold text-blue-600 hover:bg-blue-100"
                >
                  Find doctor
                </button>

                <button
                  type="button"
                  onClick={() =>
                    sendMessage(
                      "How can I view my prescription?"
                    )
                  }
                  className="shrink-0 rounded-full bg-blue-50 px-3 py-1.5 text-[10px] font-bold text-blue-600 hover:bg-blue-100"
                >
                  Prescription
                </button>

              </div>
            </div>

            {/* INPUT */}

            <div className="border-t border-slate-100 bg-white p-3">

              <div className="flex items-center gap-2 rounded-2xl border border-blue-100 bg-blue-50/40 p-1.5 focus-within:border-blue-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-100">

                <input
                  type="text"
                  value={input}
                  onChange={(e) =>
                    setInput(
                      e.target.value
                    )
                  }
                  onKeyDown={
                    handleKeyDown
                  }
                  placeholder="Ask about Schedula..."
                  className="min-w-0 flex-1 bg-transparent px-2 text-xs text-slate-700 outline-none placeholder:text-slate-400"
                />

                {/* VOICE */}

                <button
                  type="button"
                  onClick={
                    startVoiceInput
                  }
                  title="Voice input"
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition ${
                    isListening
                      ? "animate-pulse bg-red-500 text-white"
                      : "bg-white text-blue-600 shadow-sm hover:bg-blue-50"
                  }`}
                >
                  {isListening
                    ? "⏹"
                    : "🎤"}
                </button>

                {/* SEND */}

                <button
                  type="button"
                  onClick={() =>
                    sendMessage()
                  }
                  disabled={
                    !input.trim()
                  }
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md shadow-blue-200 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  ↑
                </button>

              </div>

              <div className="mt-2 flex items-center justify-between px-1">

                <p className="text-[9px] text-slate-400">
                  Schedula AI Assistant
                </p>

                {isSpeaking && (
                  <span className="text-[9px] font-bold text-blue-500">
                    🔊 Speaking...
                  </span>
                )}

              </div>

            </div>

          </div>
        )}

        {/* =================================================
            CHAT FLOATING BUTTON
        ================================================= */}

        {!chatOpen && (
          <div className="relative">

            {/* HELP BUBBLE */}

            <div className="absolute bottom-[72px] right-0 w-max max-w-[190px] animate-[chatFloat_3s_ease-in-out_infinite] rounded-2xl rounded-br-md border border-blue-100 bg-white px-3.5 py-2.5 shadow-xl shadow-blue-100">

              <div className="flex items-center gap-2">

                <span className="text-sm">
                  👋
                </span>

                <div>

                  <p className="text-[11px] font-extrabold text-slate-800">
                    Need help?
                  </p>

                  <p className="text-[9px] text-slate-500">
                    I'm here for you!
                  </p>

                </div>

              </div>

              <div className="absolute -bottom-1.5 right-5 h-3 w-3 rotate-45 border-b border-r border-blue-100 bg-white" />

            </div>

            {/* FLOATING CHARACTER */}

            <button
              type="button"
              onClick={() =>
                setChatOpen(true)
              }
              aria-label="Open Schedula Assistant"
              className="group relative flex h-16 w-16 items-center justify-center rounded-[22px] border-4 border-white bg-gradient-to-br from-blue-600 via-blue-600 to-indigo-600 text-3xl shadow-2xl shadow-blue-300 transition duration-300 hover:-translate-y-1 hover:scale-105"
            >

              <span className="absolute inset-0 animate-ping rounded-[22px] bg-blue-400 opacity-20" />

              <span className="relative animate-[doctorBob_3s_ease-in-out_infinite]">
                👨‍⚕️
              </span>

              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-green-500 text-[8px] text-white">
                ✓
              </span>

            </button>

          </div>
        )}

      </div>

      {/* ================= ANIMATIONS ================= */}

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

        @keyframes doctorBob {
          0%,
          100% {
            transform: translateY(0px) rotate(0deg);
          }

          25% {
            transform: translateY(-3px) rotate(-2deg);
          }

          50% {
            transform: translateY(-6px) rotate(0deg);
          }

          75% {
            transform: translateY(-3px) rotate(2deg);
          }
        }

        @keyframes chatFloat {
          0%,
          100% {
            transform: translateY(0px);
          }

          50% {
            transform: translateY(-5px);
          }
        }

      `}</style>
    </main>
  );
}

/* =========================================================
   LOGO
========================================================= */

function SchedulaLogo({
  small = false,
}: {
  small?: boolean;
}) {
  const size = small
    ? "h-9 w-9"
    : "h-11 w-11";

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

        <circle
          cx="10"
          cy="17"
          r="1"
          fill="white"
        />

        <circle
          cx="22"
          cy="17"
          r="1"
          fill="white"
        />
      </svg>
    </div>
  );
}

/* =========================================================
   DOCTOR ILLUSTRATION
========================================================= */

function DoctorIllustration() {
  return (
    <div className="relative h-full w-full">

      <div className="absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/10 blur-2xl" />

      <div className="absolute left-1/2 top-[42%] -translate-x-1/2 -translate-y-1/2">

        <div className="mx-auto h-24 w-24 rounded-full bg-[#f3c7a8] shadow-lg">

          <div className="absolute left-1/2 top-[-5px] h-12 w-24 -translate-x-1/2 rounded-t-full bg-slate-900" />

          <div className="absolute left-7 top-12 h-2 w-2 rounded-full bg-slate-800" />

          <div className="absolute right-7 top-12 h-2 w-2 rounded-full bg-slate-800" />

          <div className="absolute bottom-4 left-1/2 h-7 w-14 -translate-x-1/2 rounded-lg bg-white/90 shadow-sm" />

        </div>

        <div className="relative mx-auto mt-[-2px] h-44 w-48 rounded-t-[65px] bg-white shadow-xl">

          <div className="absolute left-1/2 top-0 h-28 w-20 -translate-x-1/2 bg-blue-50" />

          <div className="absolute left-1/2 top-10 h-20 w-14 -translate-x-1/2 rounded-b-full border-2 border-slate-300 border-t-0" />

          <div className="absolute bottom-6 left-1/2 h-5 w-5 -translate-x-1/2 rounded-full bg-slate-300" />

          <div className="absolute right-7 top-14 h-12 w-10 rounded-b-lg border border-slate-200" />

          <div className="absolute left-7 top-14 flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-lg font-bold text-white">
            +
          </div>

        </div>
      </div>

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

/* =========================================================
   AVATAR
========================================================= */

function AvatarLetter({
  letter,
}: {
  letter: string;
}) {
  return (
    <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-blue-100 text-xs font-bold text-blue-700">
      {letter}
    </div>
  );
}

/* =========================================================
   STAT
========================================================= */

function StatCard({
  value,
  label,
}: {
  value: string;
  label: string;
}) {
  return (
    <div className="border-b border-slate-100 p-6 text-center last:border-0 sm:border-r sm:last:border-r-0 lg:border-b-0">
      <p className="text-2xl font-black text-blue-600">
        {value}
      </p>

      <p className="mt-1 text-xs font-medium text-slate-500">
        {label}
      </p>
    </div>
  );
}

/* =========================================================
   FEATURE CARD
========================================================= */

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

/* =========================================================
   STEP CARD
========================================================= */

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

/* =========================================================
   JOURNEY
========================================================= */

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

        <h3 className="font-bold text-slate-900">
          {title}
        </h3>

        <p className="mt-1 text-sm leading-6 text-slate-500">
          {text}
        </p>

      </div>
    </div>
  );
}

/* =========================================================
   TIMELINE
========================================================= */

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

/* =========================================================
   AUDIENCE
========================================================= */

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

          {points.map(
            (point) => (
              <div
                key={point}
                className="flex items-center gap-2 text-sm font-medium text-slate-700"
              >

                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-green-50 text-xs font-bold text-green-600">
                  ✓
                </span>

                {point}

              </div>
            )
          )}

        </div>

        <Link
          href={href}
          className="mt-7 inline-flex items-center rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
        >
          Get Started

          <span className="ml-2">
            →
          </span>

        </Link>

      </div>
    </div>
  );
}