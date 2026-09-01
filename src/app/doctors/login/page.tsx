'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface RegisteredDoctor {
  id: string;
  name: string;
  email: string;
  password: string;
  phone: string;
  specialization: string;
  experienceYears: string;
  bio: string;
  initials: string;
}

export default function DoctorLoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();

    setError('');

    const loginEmail = email.trim().toLowerCase();

    if (!loginEmail) {
      setError('Please enter your email.');
      return;
    }

    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setLoading(true);

    try {
      const doctors: RegisteredDoctor[] = JSON.parse(
        localStorage.getItem('schedula_doctors') || '[]'
      );

      const doctor = doctors.find(
        (item) =>
          item.email.toLowerCase() === loginEmail &&
          item.password === password
      );

      if (!doctor) {
        setError(
          'Email ya Password galat hai. Please registered account se login karein.'
        );
        setLoading(false);
        return;
      }

      const doctorToken = {
        token: 'mock_token_' + Date.now(),
        doctorId: doctor.id,
        email: doctor.email,
        name: doctor.name,
        initials: doctor.initials,
        specialty: doctor.specialization,
        phone: doctor.phone,
        experienceYears: doctor.experienceYears,
        bio: doctor.bio,
        loginTime: new Date().toISOString(),
      };

      localStorage.setItem(
        'doctor_token',
        JSON.stringify(doctorToken)
      );

      router.push('/doctors/dashboard');
    } catch (err) {
      console.error(err);

      setError(
        'Something went wrong. Please try again.'
      );

      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F9FC] flex items-center justify-center p-4">

      <div className="w-full max-w-md">

        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-7">

          <div className="text-center mb-7">

            <div className="flex justify-center items-center gap-2 mb-3">
              <span className="text-2xl font-bold text-blue-600">
                Schedula
              </span>

              <span className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded border border-blue-100">
                Doctor Portal
              </span>
            </div>

            <h1 className="text-2xl font-bold text-slate-800">
              Doctor Login
            </h1>

            <p className="text-sm text-slate-500 mt-2">
              Login to access your doctor dashboard
            </p>

          </div>

          {error && (
            <div className="mb-5 rounded-lg bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3">
              {error}
            </div>
          )}

          <form
            onSubmit={handleLogin}
            className="space-y-5"
          >

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Email
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="doctor@gmail.com"
                autoComplete="email"
                className="w-full border border-slate-300 rounded-lg px-4 py-3 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Password
              </label>

              <input
                type="password"
                value={password}
                onChange={(e) =>
                  setPassword(e.target.value)
                }
                placeholder="Enter your password"
                autoComplete="current-password"
                className="w-full border border-slate-300 rounded-lg px-4 py-3 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold py-3 rounded-lg text-sm"
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>

          </form>

          <div className="text-center mt-6 text-sm text-slate-500">
            Don't have an account?{' '}
            <Link
              href="/doctors/register"
              className="text-blue-600 font-semibold hover:underline"
            >
              Register
            </Link>
          </div>

        </div>

      </div>
    </div>
  );
}