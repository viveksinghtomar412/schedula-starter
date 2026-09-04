"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { useAuth } from "../../Context/AuthContext";

export default function DoctorLoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setLoading(true);

    const success = login(
      email.trim(),
      password,
      "doctor"
    );

    if (!success) {
      setLoading(false);
      setError("Invalid doctor email or password.");
      return;
    }

    router.push("/doctor/dashboard");
  };

  return (
    <main className="min-h-screen bg-blue-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-lg border border-blue-100 overflow-hidden">

          {/* Header */}
          <div className="bg-blue-600 px-6 py-8 text-white">
            <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center mb-4">
              <span className="text-2xl font-bold">
                D
              </span>
            </div>

            <h1 className="text-3xl font-bold">
              Doctor Login
            </h1>

            <p className="mt-2 text-blue-100">
              Sign in to access your doctor portal
            </p>
          </div>

          {/* Form */}
          <form
            onSubmit={handleSubmit}
            className="p-6 md:p-8 space-y-5"
          >
            {error && (
              <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm">
                {error}
              </div>
            )}

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
                placeholder="doctor@example.com"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>

              <input
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError("");
                }}
                placeholder="Enter your password"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {/* Login */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold py-3 rounded-lg transition"
            >
              {loading
                ? "Signing In..."
                : "Login as Doctor"}
            </button>

            {/* Register */}
            <p className="text-center text-sm text-gray-600">
              Don't have a doctor account?{" "}
              <Link
                href="/doctor-register"
                className="text-blue-600 font-semibold hover:underline"
              >
                Register
              </Link>
            </p>

            {/* Patient Login */}
            <div className="border-t border-gray-200 pt-5 text-center">
              <p className="text-sm text-gray-500">
                Are you a patient?
              </p>

              <Link
                href="/patient-login"
                className="inline-block mt-1 text-blue-600 font-semibold hover:underline"
              >
                Patient Login
              </Link>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}