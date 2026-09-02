"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
  useCallback,
} from "react";

/* =========================================================
   APPOINTMENT TYPES
========================================================= */

export type AppointmentStatus =
  | "pending"
  | "confirmed"
  | "completed"
  | "cancelled"
  | "rejected";

/* =========================================================
   PRESCRIPTION TYPES
========================================================= */

export interface PrescriptionMedicine {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
}

export interface Prescription {
  id: string;

  diagnosis?: string;
  symptoms?: string;

  medicines?: PrescriptionMedicine[];

  advice?: string;

  followUp?: string;

  status?: "Draft" | "Issued";

  doctorName?: string;

  createdAt?: string;
  updatedAt?: string;
}

/* =========================================================
   APPOINTMENT
========================================================= */

export interface Appointment {
  id: string;

  /* PATIENT */
  patientId: string;
  patientName?: string;
  patientAge?: string | number;
  patientGender?: string;
  patientPhone?: string;
  patientEmail?: string;
  patientBloodGroup?: string;

  /* DOCTOR */
  doctorId: string;
  doctorName?: string;

  doctor?: {
    name?: string;
    specialty?: string;
  } | string;

  specialty?: string;
  doctorSpecialty?: string;

  /* APPOINTMENT */
  date: string;
  startTime: string;
  endTime?: string;

  consultationType?:
    | "Video Consultation"
    | "Clinic Visit";

  fee?: number;
  consultationFee?: number;

  reason?: string;
  symptoms?: string;
  notes?: string;

  status: AppointmentStatus;

  /* RESCHEDULE */
  rescheduledDate?: string;
  rescheduledStartTime?: string;
  rescheduledEndTime?: string;

  /* DOCTOR ACTION */
  rejectionReason?: string;
  cancellationReason?: string;
  doctorNotes?: string;

  /* TIMESTAMPS */
  createdAt?: string;
  updatedAt?: string;
  confirmedAt?: string;
  completedAt?: string;

  /* PRESCRIPTION */
  prescription?: Prescription;
}

/* =========================================================
   AVAILABILITY
========================================================= */

export type SlotStatus =
  | "available"
  | "booked"
  | "blocked";

export interface DoctorAvailability {
  id: string;
  doctorId: string;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  slotDuration: number;
  isAvailable: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TimeSlot {
  id: string;
  doctorId: string;
  date: string;
  startTime: string;
  endTime: string;
  status: SlotStatus;
  appointmentId?: string;
  createdAt: string;
  updatedAt: string;
}

/* =========================================================
   CONTEXT TYPE
========================================================= */

interface AppointmentContextType {
  appointments: Appointment[];

  addAppointment: (
    appointment: Appointment
  ) => void;

  createAppointment: (
    appointment: Omit<
      Appointment,
      "id" | "createdAt" | "updatedAt"
    >
  ) => Appointment;

  updateAppointmentStatus: (
    appointmentId: string,
    status: AppointmentStatus
  ) => void;

  cancelAppointment: (
    appointmentId: string
  ) => void;

  rejectAppointment: (
    appointmentId: string,
    reason?: string
  ) => void;

  confirmAppointment: (
    appointmentId: string
  ) => void;

  completeAppointment: (
    appointmentId: string
  ) => void;

  rescheduleAppointment: (
    appointmentId: string,
    date: string,
    startTime: string,
    endTime?: string
  ) => void;

  updateAppointment: (
    appointmentId: string,
    updates: Partial<Appointment>
  ) => void;

  addPrescription: (
    appointmentId: string,
    prescription: Prescription
  ) => void;

  getPatientAppointments: (
    patientId: string
  ) => Appointment[];

  getDoctorAppointments: (
    doctorId: string
  ) => Appointment[];

  getAppointmentById: (
    appointmentId: string
  ) => Appointment | undefined;

  availability: DoctorAvailability[];

  setDoctorAvailability: (
    availability: DoctorAvailability
  ) => void;

  slots: TimeSlot[];

  addTimeSlot: (
    slot: TimeSlot
  ) => void;
}

/* =========================================================
   CONTEXT
========================================================= */

const AppointmentContext =
  createContext<
    AppointmentContextType | undefined
  >(undefined);

/* =========================================================
   STORAGE KEYS
========================================================= */

const APPOINTMENTS_STORAGE_KEY =
  "medicare_appointments";

const AVAILABILITY_STORAGE_KEY =
  "medicare_doctor_availability";

const SLOTS_STORAGE_KEY =
  "medicare_time_slots";

/* =========================================================
   HELPER
========================================================= */

function normalizeId(value: unknown): string {
  return String(value || "")
    .trim()
    .toLowerCase();
}

/* =========================================================
   PROVIDER
========================================================= */

export function AppointmentProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [appointments, setAppointments] =
    useState<Appointment[]>([]);

  const [availability, setAvailability] =
    useState<DoctorAvailability[]>([]);

  const [slots, setSlots] =
    useState<TimeSlot[]>([]);

  const [appointmentsLoaded, setAppointmentsLoaded] =
    useState(false);

  const [availabilityLoaded, setAvailabilityLoaded] =
    useState(false);

  const [slotsLoaded, setSlotsLoaded] =
    useState(false);

  /* =======================================================
     LOAD APPOINTMENTS
  ======================================================= */

  useEffect(() => {
    try {
      const stored = localStorage.getItem(
        APPOINTMENTS_STORAGE_KEY
      );

      if (stored) {
        const parsed = JSON.parse(stored);

        if (Array.isArray(parsed)) {
          setAppointments(parsed);
        }
      }
    } catch (error) {
      console.error(
        "Failed to load appointments:",
        error
      );
    } finally {
      setAppointmentsLoaded(true);
    }
  }, []);

  /* =======================================================
     LOAD AVAILABILITY
  ======================================================= */

  useEffect(() => {
    try {
      const stored = localStorage.getItem(
        AVAILABILITY_STORAGE_KEY
      );

      if (stored) {
        const parsed = JSON.parse(stored);

        if (Array.isArray(parsed)) {
          setAvailability(parsed);
        }
      }
    } catch (error) {
      console.error(
        "Failed to load availability:",
        error
      );
    } finally {
      setAvailabilityLoaded(true);
    }
  }, []);

  /* =======================================================
     LOAD SLOTS
  ======================================================= */

  useEffect(() => {
    try {
      const stored = localStorage.getItem(
        SLOTS_STORAGE_KEY
      );

      if (stored) {
        const parsed = JSON.parse(stored);

        if (Array.isArray(parsed)) {
          setSlots(parsed);
        }
      }
    } catch (error) {
      console.error(
        "Failed to load time slots:",
        error
      );
    } finally {
      setSlotsLoaded(true);
    }
  }, []);

  /* =======================================================
     SAVE APPOINTMENTS
  ======================================================= */

  useEffect(() => {
    if (!appointmentsLoaded) {
      return;
    }

    try {
      localStorage.setItem(
        APPOINTMENTS_STORAGE_KEY,
        JSON.stringify(appointments)
      );

      window.dispatchEvent(
        new CustomEvent(
          "medicare-appointments-updated",
          {
            detail: appointments,
          }
        )
      );
    } catch (error) {
      console.error(
        "Failed to save appointments:",
        error
      );
    }
  }, [appointments, appointmentsLoaded]);

  /* =======================================================
     SAVE AVAILABILITY
  ======================================================= */

  useEffect(() => {
    if (!availabilityLoaded) {
      return;
    }

    try {
      localStorage.setItem(
        AVAILABILITY_STORAGE_KEY,
        JSON.stringify(availability)
      );

      window.dispatchEvent(
        new CustomEvent(
          "medicare-availability-updated",
          {
            detail: availability,
          }
        )
      );
    } catch (error) {
      console.error(
        "Failed to save availability:",
        error
      );
    }
  }, [
    availability,
    availabilityLoaded,
  ]);

  /* =======================================================
     SAVE SLOTS
  ======================================================= */

  useEffect(() => {
    if (!slotsLoaded) {
      return;
    }

    try {
      localStorage.setItem(
        SLOTS_STORAGE_KEY,
        JSON.stringify(slots)
      );

      window.dispatchEvent(
        new CustomEvent(
          "medicare-slots-updated",
          {
            detail: slots,
          }
        )
      );
    } catch (error) {
      console.error(
        "Failed to save slots:",
        error
      );
    }
  }, [slots, slotsLoaded]);

  /* =======================================================
     CROSS TAB - APPOINTMENTS
  ======================================================= */

  useEffect(() => {
    const handleStorageChange = (
      event: StorageEvent
    ) => {
      if (
        event.key !==
          APPOINTMENTS_STORAGE_KEY ||
        !event.newValue
      ) {
        return;
      }

      try {
        const updated =
          JSON.parse(event.newValue);

        if (Array.isArray(updated)) {
          setAppointments((current) => {
            if (
              JSON.stringify(current) ===
              JSON.stringify(updated)
            ) {
              return current;
            }

            return updated;
          });
        }
      } catch (error) {
        console.error(
          "Failed to sync appointments:",
          error
        );
      }
    };

    const handleCustomUpdates = (
      event: Event
    ) => {
      const customEvent =
        event as CustomEvent<Appointment[]>;

      const updated =
        customEvent.detail;

      if (!Array.isArray(updated)) {
        return;
      }

      setAppointments((current) => {
        if (
          JSON.stringify(current) ===
          JSON.stringify(updated)
        ) {
          return current;
        }

        return updated;
      });
    };

    window.addEventListener(
      "storage",
      handleStorageChange
    );

    window.addEventListener(
      "medicare-appointments-updated",
      handleCustomUpdates
    );

    return () => {
      window.removeEventListener(
        "storage",
        handleStorageChange
      );

      window.removeEventListener(
        "medicare-appointments-updated",
        handleCustomUpdates
      );
    };
  }, []);

  /* =======================================================
     CROSS TAB - AVAILABILITY
  ======================================================= */

  useEffect(() => {
    const handleStorageChange = (
      event: StorageEvent
    ) => {
      if (
        event.key !==
          AVAILABILITY_STORAGE_KEY ||
        !event.newValue
      ) {
        return;
      }

      try {
        const updated =
          JSON.parse(event.newValue);

        if (Array.isArray(updated)) {
          setAvailability((current) => {
            if (
              JSON.stringify(current) ===
              JSON.stringify(updated)
            ) {
              return current;
            }

            return updated;
          });
        }
      } catch (error) {
        console.error(
          "Failed to sync availability:",
          error
        );
      }
    };

    const handleCustomUpdates = (
      event: Event
    ) => {
      const customEvent =
        event as CustomEvent<
          DoctorAvailability[]
        >;

      const updated =
        customEvent.detail;

      if (!Array.isArray(updated)) {
        return;
      }

      setAvailability((current) => {
        if (
          JSON.stringify(current) ===
          JSON.stringify(updated)
        ) {
          return current;
        }

        return updated;
      });
    };

    window.addEventListener(
      "storage",
      handleStorageChange
    );

    window.addEventListener(
      "medicare-availability-updated",
      handleCustomUpdates
    );

    return () => {
      window.removeEventListener(
        "storage",
        handleStorageChange
      );

      window.removeEventListener(
        "medicare-availability-updated",
        handleCustomUpdates
      );
    };
  }, []);

  /* =======================================================
     CROSS TAB - SLOTS
  ======================================================= */

  useEffect(() => {
    const handleStorageChange = (
      event: StorageEvent
    ) => {
      if (
        event.key !== SLOTS_STORAGE_KEY ||
        !event.newValue
      ) {
        return;
      }

      try {
        const updated =
          JSON.parse(event.newValue);

        if (Array.isArray(updated)) {
          setSlots((current) => {
            if (
              JSON.stringify(current) ===
              JSON.stringify(updated)
            ) {
              return current;
            }

            return updated;
          });
        }
      } catch (error) {
        console.error(
          "Failed to sync slots:",
          error
        );
      }
    };

    const handleCustomUpdates = (
      event: Event
    ) => {
      const customEvent =
        event as CustomEvent<TimeSlot[]>;

      const updated =
        customEvent.detail;

      if (!Array.isArray(updated)) {
        return;
      }

      setSlots((current) => {
        if (
          JSON.stringify(current) ===
          JSON.stringify(updated)
        ) {
          return current;
        }

        return updated;
      });
    };

    window.addEventListener(
      "storage",
      handleStorageChange
    );

    window.addEventListener(
      "medicare-slots-updated",
      handleCustomUpdates
    );

    return () => {
      window.removeEventListener(
        "storage",
        handleStorageChange
      );

      window.removeEventListener(
        "medicare-slots-updated",
        handleCustomUpdates
      );
    };
  }, []);

  /* =======================================================
     ADD APPOINTMENT
  ======================================================= */

  const addAppointment = useCallback(
    (appointment: Appointment) => {
      setAppointments((previous) => {
        const exists = previous.some(
          (item) =>
            item.id === appointment.id
        );

        if (exists) {
          return previous;
        }

        return [
          ...previous,
          appointment,
        ];
      });
    },
    []
  );

  /* =======================================================
     CREATE APPOINTMENT
  ======================================================= */

  const createAppointment = useCallback(
    (
      appointment: Omit<
        Appointment,
        "id" | "createdAt" | "updatedAt"
      >
    ): Appointment => {
      const now =
        new Date().toISOString();

      const newAppointment: Appointment = {
        ...appointment,

        id: `APT-${Date.now()}-${Math.random()
          .toString(36)
          .substring(2, 8)
          .toUpperCase()}`,

        createdAt: now,
        updatedAt: now,
      };

      setAppointments((previous) => [
        ...previous,
        newAppointment,
      ]);

      setSlots((previous) =>
        previous.map((slot) => {
          const sameDoctor =
            normalizeId(slot.doctorId) ===
            normalizeId(
              newAppointment.doctorId
            );

          const sameDate =
            slot.date ===
            newAppointment.date;

          const sameTime =
            slot.startTime ===
            newAppointment.startTime;

          if (
            sameDoctor &&
            sameDate &&
            sameTime &&
            slot.status === "available"
          ) {
            return {
              ...slot,
              status: "booked",
              appointmentId:
                newAppointment.id,
              updatedAt: now,
            };
          }

          return slot;
        })
      );

      return newAppointment;
    },
    []
  );

  /* =======================================================
     UPDATE STATUS
  ======================================================= */

  const updateAppointmentStatus =
    useCallback(
      (
        appointmentId: string,
        status: AppointmentStatus
      ) => {
        const now =
          new Date().toISOString();

        setAppointments((previous) =>
          previous.map(
            (appointment) => {
              if (
                appointment.id !==
                appointmentId
              ) {
                return appointment;
              }

              return {
                ...appointment,
                status,
                updatedAt: now,

                ...(status === "confirmed"
                  ? {
                      confirmedAt: now,
                    }
                  : {}),

                ...(status === "completed"
                  ? {
                      completedAt: now,
                    }
                  : {}),
              };
            }
          )
        );
      },
      []
    );

  /* =======================================================
     CONFIRM
  ======================================================= */

  const confirmAppointment =
    useCallback(
      (appointmentId: string) => {
        updateAppointmentStatus(
          appointmentId,
          "confirmed"
        );
      },
      [updateAppointmentStatus]
    );

  /* =======================================================
     REJECT
  ======================================================= */

  const rejectAppointment =
    useCallback(
      (
        appointmentId: string,
        reason?: string
      ) => {
        const now =
          new Date().toISOString();

        setAppointments((previous) =>
          previous.map(
            (appointment) =>
              appointment.id ===
              appointmentId
                ? {
                    ...appointment,
                    status: "rejected",
                    rejectionReason:
                      reason,
                    updatedAt: now,
                  }
                : appointment
          )
        );
      },
      []
    );

  /* =======================================================
     CANCEL
  ======================================================= */

  const cancelAppointment =
    useCallback(
      (appointmentId: string) => {
        updateAppointmentStatus(
          appointmentId,
          "cancelled"
        );
      },
      [updateAppointmentStatus]
    );

  /* =======================================================
     COMPLETE
  ======================================================= */

  const completeAppointment =
    useCallback(
      (appointmentId: string) => {
        updateAppointmentStatus(
          appointmentId,
          "completed"
        );
      },
      [updateAppointmentStatus]
    );

  /* =======================================================
     RESCHEDULE
  ======================================================= */

  const rescheduleAppointment =
    useCallback(
      (
        appointmentId: string,
        date: string,
        startTime: string,
        endTime?: string
      ) => {
        const now =
          new Date().toISOString();

        setAppointments((previous) =>
          previous.map(
            (appointment) =>
              appointment.id ===
              appointmentId
                ? {
                    ...appointment,

                    date,
                    startTime,

                    endTime:
                      endTime ||
                      appointment.endTime,

                    rescheduledDate:
                      date,

                    rescheduledStartTime:
                      startTime,

                    rescheduledEndTime:
                      endTime,

                    status: "pending",

                    updatedAt: now,
                  }
                : appointment
          )
        );
      },
      []
    );

  /* =======================================================
     UPDATE APPOINTMENT
  ======================================================= */

  const updateAppointment =
    useCallback(
      (
        appointmentId: string,
        updates: Partial<Appointment>
      ) => {
        setAppointments((previous) =>
          previous.map(
            (appointment) =>
              appointment.id ===
              appointmentId
                ? {
                    ...appointment,
                    ...updates,
                    updatedAt:
                      new Date().toISOString(),
                  }
                : appointment
          )
        );
      },
      []
    );

  /* =======================================================
     ADD / UPDATE PRESCRIPTION
  ======================================================= */

  const addPrescription =
    useCallback(
      (
        appointmentId: string,
        prescription: Prescription
      ) => {
        const now =
          new Date().toISOString();

        setAppointments((previous) =>
          previous.map(
            (appointment) =>
              appointment.id ===
              appointmentId
                ? {
                    ...appointment,

                    prescription: {
                      ...prescription,
                      updatedAt: now,
                      createdAt:
                        prescription.createdAt ||
                        now,
                    },

                    updatedAt: now,
                  }
                : appointment
          )
        );
      },
      []
    );

  /* =======================================================
     PATIENT APPOINTMENTS
  ======================================================= */

  const getPatientAppointments =
    useCallback(
      (patientId: string) => {
        return appointments.filter(
          (appointment) =>
            normalizeId(
              appointment.patientId
            ) === normalizeId(patientId)
        );
      },
      [appointments]
    );

  /* =======================================================
     DOCTOR APPOINTMENTS
  ======================================================= */

  const getDoctorAppointments =
    useCallback(
      (doctorId: string) => {
        return appointments.filter(
          (appointment) =>
            normalizeId(
              appointment.doctorId
            ) === normalizeId(doctorId)
        );
      },
      [appointments]
    );

  /* =======================================================
     GET APPOINTMENT
  ======================================================= */

  const getAppointmentById =
    useCallback(
      (appointmentId: string) => {
        return appointments.find(
          (appointment) =>
            appointment.id ===
            appointmentId
        );
      },
      [appointments]
    );

  /* =======================================================
     AVAILABILITY
  ======================================================= */

  const setDoctorAvailability =
    useCallback(
      (
        newAvailability: DoctorAvailability
      ) => {
        setAvailability((previous) => {
          const newDoctorId =
            normalizeId(
              newAvailability.doctorId
            );

          const existingIndex =
            previous.findIndex(
              (item) =>
                item.id ===
                  newAvailability.id &&
                normalizeId(
                  item.doctorId
                ) === newDoctorId
            );

          if (existingIndex !== -1) {
            return previous.map(
              (item, index) =>
                index === existingIndex
                  ? {
                      ...item,
                      ...newAvailability,
                    }
                  : item
            );
          }

          const duplicateIndex =
            previous.findIndex(
              (item) =>
                normalizeId(
                  item.doctorId
                ) === newDoctorId &&
                item.dayOfWeek ===
                  newAvailability.dayOfWeek &&
                item.startTime ===
                  newAvailability.startTime &&
                item.endTime ===
                  newAvailability.endTime &&
                item.slotDuration ===
                  newAvailability.slotDuration
            );

          if (duplicateIndex !== -1) {
            return previous.map(
              (item, index) =>
                index === duplicateIndex
                  ? {
                      ...item,
                      ...newAvailability,
                    }
                  : item
            );
          }

          return [
            ...previous,
            newAvailability,
          ];
        });
      },
      []
    );

  /* =======================================================
     ADD TIME SLOT
  ======================================================= */

  const addTimeSlot = useCallback(
    (newSlot: TimeSlot) => {
      setSlots((previous) => {
        const exists = previous.some(
          (slot) =>
            slot.id === newSlot.id ||
            (normalizeId(
              slot.doctorId
            ) ===
              normalizeId(
                newSlot.doctorId
              ) &&
              slot.date === newSlot.date &&
              slot.startTime ===
                newSlot.startTime)
        );

        if (exists) {
          return previous;
        }

        return [
          ...previous,
          newSlot,
        ];
      });
    },
    []
  );

  /* =======================================================
     PROVIDER
  ======================================================= */

  return (
    <AppointmentContext.Provider
      value={{
        appointments,

        addAppointment,
        createAppointment,

        updateAppointmentStatus,

        cancelAppointment,
        rejectAppointment,
        confirmAppointment,
        completeAppointment,

        rescheduleAppointment,
        updateAppointment,

        addPrescription,

        getPatientAppointments,
        getDoctorAppointments,
        getAppointmentById,

        availability,
        setDoctorAvailability,

        slots,
        addTimeSlot,
      }}
    >
      {children}
    </AppointmentContext.Provider>
  );
}

/* =========================================================
   HOOK
========================================================= */

export function useAppointments() {
  const context =
    useContext(AppointmentContext);

  if (!context) {
    throw new Error(
      "useAppointments must be used inside AppointmentProvider"
    );
  }

  return context;
}