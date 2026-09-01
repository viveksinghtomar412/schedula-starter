'use client';

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';

import type {
  Appointment,
  AppointmentStatus,
} from '../types/appointment';

export type { Appointment, AppointmentStatus };

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

interface AppointmentContextType {
  appointments: Appointment[];
  notifications: NotificationItem[];

  addAppointment: (
    appointment: Omit<Appointment, 'id'>
  ) => { success: boolean; message: string };

  updateStatus: (
    id: string,
    status: AppointmentStatus
  ) => void;

  rescheduleAppointment: (
    id: string,
    newDate: string,
    newTime: string,
    newEndTime?: string
  ) => { success: boolean; message: string };

  markNotificationRead: (id: string) => void;

  addNotification: (
    title: string,
    message: string
  ) => void;
}

const initialAppointments: Appointment[] = [
  {
    id: 'APT-101',
    doctorId: 'DOC-001',
    patientName: 'Aarav Sharma',
    patientPhone: '+91 9876543210',
    patientEmail: 'aarav@example.com',
    doctorName: 'Dr. Sarah Haddad',
    doctorSpecialty: 'Cardiology',
    doctorPhoto:
      'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=150',
    date: '2026-09-02',
    timeSlot: '10:00 AM',
    endTime: '11:00 AM',
    type: 'In-Person',
    status: 'CONFIRMED',
    hasPrescription: false,
  },
  {
    id: 'APT-102',
    doctorId: 'DOC-001',
    patientName: 'Priya Verma',
    patientPhone: '+91 9123456789',
    patientEmail: 'priya@example.com',
    doctorName: 'Dr. Sarah Haddad',
    doctorSpecialty: 'Cardiology',
    doctorPhoto:
      'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=150',
    date: '2026-08-28',
    timeSlot: '11:30 AM',
    endTime: '12:30 PM',
    type: 'Video Call',
    status: 'COMPLETED',
    prescriptionUrl: '#',
    hasPrescription: true,
  },
];

const initialNotifications: NotificationItem[] = [
  {
    id: '1',
    title: 'Booking Confirmed',
    message:
      'Your appointment with Dr. Sarah Haddad is confirmed.',
    timestamp: '10 mins ago',
    read: false,
  },
  {
    id: '2',
    title: 'Prescription Available',
    message:
      'Dr. Sarah Haddad added a new prescription.',
    timestamp: '1 hour ago',
    read: false,
  },
];

const APPOINTMENTS_STORAGE_KEY =
  'schedula_appointments';

const NOTIFICATIONS_STORAGE_KEY =
  'schedula_notifications';

const AppointmentContext =
  createContext<AppointmentContextType | undefined>(
    undefined
  );

/* =========================================================
   TIME HELPERS
========================================================= */

const timeToMinutes = (time: string): number => {
  const value = time.trim();

  const match = value.match(
    /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i
  );

  if (!match) {
    return -1;
  }

  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const period = match[3].toUpperCase();

  if (hours < 1 || hours > 12 || minutes < 0 || minutes > 59) {
    return -1;
  }

  if (period === 'AM') {
    if (hours === 12) hours = 0;
  } else {
    if (hours !== 12) hours += 12;
  }

  return hours * 60 + minutes;
};

const isValidDate = (date: string): boolean => {
  return /^\d{4}-\d{2}-\d{2}$/.test(date);
};

const isWithinWorkingHours = (
  startTime: string,
  endTime: string
): boolean => {
  const start = timeToMinutes(startTime);
  const end = timeToMinutes(endTime);

  const openingTime = 9 * 60;
  const closingTime = 18 * 60;

  if (start === -1 || end === -1) {
    return false;
  }

  return (
    start >= openingTime &&
    end <= closingTime &&
    end > start
  );
};

const hasTimeOverlap = (
  startA: number,
  endA: number,
  startB: number,
  endB: number
): boolean => {
  return startA < endB && endA > startB;
};

/* =========================================================
   PROVIDER
========================================================= */

export function AppointmentProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [appointments, setAppointments] =
    useState<Appointment[]>(initialAppointments);

  const [notifications, setNotifications] =
    useState<NotificationItem[]>(
      initialNotifications
    );

  const [hydrated, setHydrated] =
    useState(false);

  /* =========================================================
     LOAD SAVED DATA
  ========================================================= */

  useEffect(() => {
    try {
      const savedAppointments =
        localStorage.getItem(
          APPOINTMENTS_STORAGE_KEY
        );

      const savedNotifications =
        localStorage.getItem(
          NOTIFICATIONS_STORAGE_KEY
        );

      if (savedAppointments) {
        const parsedAppointments =
          JSON.parse(savedAppointments);

        if (Array.isArray(parsedAppointments)) {
          setAppointments(parsedAppointments);
        }
      }

      if (savedNotifications) {
        const parsedNotifications =
          JSON.parse(savedNotifications);

        if (Array.isArray(parsedNotifications)) {
          setNotifications(parsedNotifications);
        }
      }
    } catch (error) {
      console.error(
        'Failed to load saved appointment data:',
        error
      );
    } finally {
      setHydrated(true);
    }
  }, []);

  /* =========================================================
     SAVE APPOINTMENTS
  ========================================================= */

  useEffect(() => {
    if (!hydrated) return;

    try {
      localStorage.setItem(
        APPOINTMENTS_STORAGE_KEY,
        JSON.stringify(appointments)
      );
    } catch (error) {
      console.error(
        'Failed to save appointments:',
        error
      );
    }
  }, [appointments, hydrated]);

  /* =========================================================
     SAVE NOTIFICATIONS
  ========================================================= */

  useEffect(() => {
    if (!hydrated) return;

    try {
      localStorage.setItem(
        NOTIFICATIONS_STORAGE_KEY,
        JSON.stringify(notifications)
      );
    } catch (error) {
      console.error(
        'Failed to save notifications:',
        error
      );
    }
  }, [notifications, hydrated]);

  /* =========================================================
     ADD NOTIFICATION
  ========================================================= */

  const addNotification = (
    title: string,
    message: string
  ) => {
    const newNotification: NotificationItem = {
      id: Date.now().toString(),
      title,
      message,
      timestamp: 'Just now',
      read: false,
    };

    setNotifications((previous) => [
      newNotification,
      ...previous,
    ]);
  };

  /* =========================================================
     ADD APPOINTMENT / BOOKING
  ========================================================= */

  const addAppointment = (
    appointmentData: Omit<Appointment, 'id'>
  ) => {
    const {
      doctorId,
      date,
      timeSlot,
      endTime,
    } = appointmentData;

    if (!doctorId) {
      return {
        success: false,
        message: 'Doctor ID is required.',
      };
    }

    if (!isValidDate(date)) {
      return {
        success: false,
        message: 'Invalid appointment date.',
      };
    }

    if (!isWithinWorkingHours(timeSlot, endTime)) {
      return {
        success: false,
        message:
          'Appointments must be scheduled between 9:00 AM and 6:00 PM.',
      };
    }

    const newStart = timeToMinutes(timeSlot);
    const newEnd = timeToMinutes(endTime);

    const conflictingAppointment =
      appointments.find((appointment) => {
        if (
          appointment.doctorId !== doctorId ||
          appointment.date !== date
        ) {
          return false;
        }

        if (
          appointment.status === 'CANCELLED' ||
          appointment.status === 'MISSED' ||
          appointment.status === 'COMPLETED'
        ) {
          return false;
        }

        const existingStart =
          timeToMinutes(appointment.timeSlot);

        const existingEnd =
          timeToMinutes(appointment.endTime);

        return hasTimeOverlap(
          newStart,
          newEnd,
          existingStart,
          existingEnd
        );
      });

    if (conflictingAppointment) {
      return {
        success: false,
        message:
          'This doctor already has an appointment during the selected time.',
      };
    }

    const newAppointment: Appointment = {
      ...appointmentData,
      id: `APT-${Date.now()}`,
    };

    setAppointments((previous) => [
      ...previous,
      newAppointment,
    ]);

    addNotification(
      'New Appointment Booked',
      `Appointment with ${newAppointment.doctorName} scheduled for ${newAppointment.date} at ${newAppointment.timeSlot}.`
    );

    return {
      success: true,
      message: 'Appointment booked successfully.',
    };
  };

  /* =========================================================
     UPDATE STATUS
  ========================================================= */

  const updateStatus = (
    id: string,
    status: AppointmentStatus
  ) => {
    const appointment = appointments.find(
      (item) => item.id === id
    );

    if (!appointment) {
      return;
    }

    setAppointments((previous) =>
      previous.map((item) =>
        item.id === id
          ? {
              ...item,
              status,
            }
          : item
      )
    );

    let title = 'Appointment Updated';
    let message = `Appointment ${id} status changed to ${status}.`;

    if (status === 'CONFIRMED') {
      title = 'Appointment Confirmed';
      message = `Your appointment with ${appointment.doctorName} has been confirmed.`;
    }

    if (status === 'CANCELLED') {
      title = 'Appointment Cancelled';
      message = `Your appointment with ${appointment.doctorName} has been cancelled.`;
    }

    if (status === 'COMPLETED') {
      title = 'Appointment Completed';
      message = `Appointment ${id} has been marked as completed.`;
    }

    if (status === 'MISSED') {
      title = 'Appointment Missed';
      message = `Appointment ${id} has been marked as missed.`;
    }

    addNotification(title, message);
  };

  /* =========================================================
     RESCHEDULE APPOINTMENT
  ========================================================= */

  const rescheduleAppointment = (
    id: string,
    newDate: string,
    newTime: string,
    newEndTime?: string
  ) => {
    const appointment = appointments.find(
      (item) => item.id === id
    );

    if (!appointment) {
      return {
        success: false,
        message: 'Appointment not found.',
      };
    }

    const finalEndTime =
      newEndTime || appointment.endTime;

    if (!isValidDate(newDate)) {
      return {
        success: false,
        message: 'Invalid appointment date.',
      };
    }

    if (
      !isWithinWorkingHours(
        newTime,
        finalEndTime
      )
    ) {
      return {
        success: false,
        message:
          'Appointments must be scheduled between 9:00 AM and 6:00 PM.',
      };
    }

    const newStart = timeToMinutes(newTime);
    const newEnd = timeToMinutes(finalEndTime);

    const conflictingAppointment =
      appointments.find((item) => {
        if (item.id === id) {
          return false;
        }

        if (
          item.doctorId !== appointment.doctorId ||
          item.date !== newDate
        ) {
          return false;
        }

        if (
          item.status === 'CANCELLED' ||
          item.status === 'MISSED' ||
          item.status === 'COMPLETED'
        ) {
          return false;
        }

        return hasTimeOverlap(
          newStart,
          newEnd,
          timeToMinutes(item.timeSlot),
          timeToMinutes(item.endTime)
        );
      });

    if (conflictingAppointment) {
      return {
        success: false,
        message:
          'This doctor already has another appointment during the selected time.',
      };
    }

    setAppointments((previous) =>
      previous.map((item) =>
        item.id === id
          ? {
              ...item,
              date: newDate,
              timeSlot: newTime,
              endTime: finalEndTime,
              status: 'CONFIRMED',
            }
          : item
      )
    );

    addNotification(
      'Appointment Rescheduled',
      `Appointment with ${appointment.doctorName} moved to ${newDate} at ${newTime} - ${finalEndTime}.`
    );

    return {
      success: true,
      message: 'Appointment rescheduled successfully.',
    };
  };

  /* =========================================================
     MARK NOTIFICATION READ
  ========================================================= */

  const markNotificationRead = (
    id: string
  ) => {
    setNotifications((previous) =>
      previous.map((notification) =>
        notification.id === id
          ? {
              ...notification,
              read: true,
            }
          : notification
      )
    );
  };

  return (
    <AppointmentContext.Provider
      value={{
        appointments,
        notifications,
        addAppointment,
        updateStatus,
        rescheduleAppointment,
        markNotificationRead,
        addNotification,
      }}
    >
      {children}
    </AppointmentContext.Provider>
  );
}

/* =========================================================
   HOOK
========================================================= */

export const useAppointments = () => {
  const context =
    useContext(AppointmentContext);

  if (!context) {
    throw new Error(
      'useAppointments must be used within AppointmentProvider'
    );
  }

  return context;
};