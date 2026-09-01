'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface DoctorData {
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

const getInitials = (name: string) => {
  const cleanName = name.replace(/^Dr\.\s*/i, '').trim();

  if (!cleanName) return 'D';

  return cleanName
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0))
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

export default function DoctorRegisterPage() {
  const router = useRouter();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [experienceYears, setExperienceYears] = useState('');
  const [bio, setBio] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();

    setError('');
    setSuccess('');

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.trim();

    if (!cleanName) {
      setError('Please enter your full name.');
      return;
    }

    if (!cleanEmail) {
      setError('Please enter your email.');
      return;
    }

    if (!cleanPhone) {
      setError('Please enter your phone number.');
      return;
    }

    if (!specialization) {
      setError('Please select your specialization.');
      return;
    }

    if (!password) {
      setError('Please enter a password.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      const existingDoctors: DoctorData[] = JSON.parse(
        localStorage.getItem('schedula_doctors') || '[]'
      );

      const alreadyExists = existingDoctors.some(
        (doctor) => doctor.email.toLowerCase() === cleanEmail
      );

      if (alreadyExists) {
        setError('This email is already registered.');
        setLoading(false);
        return;
      }

      const newDoctor: DoctorData = {
        id: 'doctor_' + Date.now(),
        name: cleanName,
        email: cleanEmail,
        password,
        phone: cleanPhone,
        specialization,
        experienceYears: experienceYears.trim(),
        bio: bio.trim(),
        initials: getInitials(cleanName),
      };

      localStorage.setItem(
        'schedula_doctors',
        JSON.stringify([
          ...existingDoctors,
          newDoctor,
        ])
      );

      setSuccess(
        'Registration successful. Please login with your email and password.'
      );

      setTimeout(() => {
        router.push('/doctors/login');
      }, 800);
    } catch (err) {
      console.error(err);
      setError('Something went wrong. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F9FC] flex items-center justify-center p-4">

      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl border border-slate-200 p-6 md:p-8">

        <div className="text-center mb-7">
          <h1 className="text-2xl font-bold text-slate-800">
            Doctor Registration
          </h1>

          <p className="text-sm text-slate-500 mt-2">
            Create your Schedula Doctor Portal account
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 rounded-lg bg-green-50 border border-green-200 text-green-600 text-sm px-4 py-3">
            {success}
          </div>
        )}

        <form
          onSubmit={handleRegister}
          className="space-y-5"
        >

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              Full Name
            </label>

            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Dr. Suresh Tomar"
              className="w-full border border-slate-300 rounded-lg px-4 py-3 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Email
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="doctor@gmail.com"
                className="w-full border border-slate-300 rounded-lg px-4 py-3 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Phone
              </label>

              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="9876543210"
                className="w-full border border-slate-300 rounded-lg px-4 py-3 text-sm outline-none focus:border-blue-500"
              />
            </div>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Password
              </label>

              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full border border-slate-300 rounded-lg px-4 py-3 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Confirm Password
              </label>

              <input
                type="password"
                value={confirmPassword}
                onChange={(e) =>
                  setConfirmPassword(e.target.value)
                }
                placeholder="Confirm password"
                className="w-full border border-slate-300 rounded-lg px-4 py-3 text-sm outline-none focus:border-blue-500"
              />
            </div>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Specialization
              </label>

              <select
                value={specialization}
                onChange={(e) =>
                  setSpecialization(e.target.value)
                }
                className="w-full border border-slate-300 rounded-lg px-4 py-3 text-sm outline-none focus:border-blue-500 bg-white"
              >
                <option value="">
                  Select specialization
                </option>
                <option value="General Physician">
                  General Physician
                </option>
                <option value="Cardiologist">
                  Cardiologist
                </option>
                <option value="Dermatologist">
                  Dermatologist
                </option>
                <option value="Dentist">
                  Dentist
                </option>
                <option value="Pediatrician">
                  Pediatrician
                </option>
                <option value="Neurologist">
                  Neurologist
                </option>
                <option value="Orthopedic">
                  Orthopedic
                </option>
                <option value="Gynecologist">
                  Gynecologist
                </option>
                <option value="Psychiatrist">
                  Psychiatrist
                </option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Experience
              </label>

              <input
                type="text"
                value={experienceYears}
                onChange={(e) =>
                  setExperienceYears(e.target.value)
                }
                placeholder="5 years"
                className="w-full border border-slate-300 rounded-lg px-4 py-3 text-sm outline-none focus:border-blue-500"
              />
            </div>

          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              Professional Bio
            </label>

            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Write a short professional bio..."
              rows={4}
              className="w-full border border-slate-300 rounded-lg px-4 py-3 text-sm outline-none focus:border-blue-500 resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold py-3 rounded-lg text-sm"
          >
            {loading
              ? 'Creating Account...'
              : 'Create Doctor Account'}
          </button>

        </form>

        <div className="text-center mt-6 text-sm text-slate-500">
          Already have an account?{' '}
          <Link
            href="/doctors/login"
            className="text-blue-600 font-semibold hover:underline"
          >
            Login
          </Link>
        </div>

      </div>
    </div>
  );
}