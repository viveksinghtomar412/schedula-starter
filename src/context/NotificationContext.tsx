"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import type {
  Appointment,
  AppointmentStatus,
} from "./AppointmentContext";

export type NotificationType =
  | "appointment"
  | "confirmation"
  | "rejection"
  | "cancellation"
  | "reschedule"
  | "prescription"
  | "general";

export interface Notification {
  id: string;

  recipientId: string;
  senderId?: string;

  type: NotificationType;

  title: string;
  message: string;

  appointmentId?: string;

  read: boolean;

  createdAt: string;
}

interface NotificationContextType {
  notifications: Notification[];

  addNotification: (
    notification: Omit<
      Notification,
      "id" | "createdAt" | "read"
    >
  ) => void;

  markNotificationRead: (
    notificationId: string
  ) => void;

  markAllNotificationsRead: (
    recipientId: string
  ) => void;

  deleteNotification: (
    notificationId: string
  ) => void;

  getUserNotifications: (
    recipientId: string
  ) => Notification[];

  getUnreadCount: (
    recipientId: string
  ) => number;
}

const NotificationContext =
  createContext<
    NotificationContextType | undefined
  >(undefined);

const NOTIFICATIONS_KEY =
  "doctor_portal_notifications";

const APPOINTMENTS_KEY =
  "medicare_appointments";

const APPOINTMENTS_UPDATED_EVENT =
  "medicare-appointments-updated";

const NOTIFICATIONS_UPDATED_EVENT =
  "medicare-notifications-updated";

/* ---------------------------------------------------
   Helpers
--------------------------------------------------- */

const normalizeId = (value: unknown) =>
  String(value ?? "")
    .trim()
    .toLowerCase();

const getDoctorId = (appointment: Appointment) =>
  normalizeId(appointment.doctorId);

const getPatientId = (appointment: Appointment) =>
  normalizeId(appointment.patientId);

const getDoctorName = (appointment: Appointment) =>
  appointment.doctorName ||
  (typeof appointment.doctor === "object"
    ? appointment.doctor?.name
    : appointment.doctor) ||
  "Doctor";

const getPatientName = (appointment: Appointment) =>
  appointment.patientName || "Patient";

/* ---------------------------------------------------
   Component
--------------------------------------------------- */

export function NotificationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [notifications, setNotifications] =
    useState<Notification[]>([]);

  const [notificationsLoaded, setNotificationsLoaded] =
    useState(false);

  /*
    Previous appointment status snapshot.

    Example:
    {
      "apt-123": "pending",
      "apt-456": "confirmed"
    }
  */
  const previousAppointmentsRef = useRef<
    Record<string, AppointmentStatus>
  >({});

  const appointmentInitializedRef = useRef(false);

  /* -------------------------------------------------
     Generate notification ID
  ------------------------------------------------- */

  const generateId = () => {
    return `notification_${Date.now()}_${Math.random()
      .toString(36)
      .substring(2, 8)}`;
  };

  /* -------------------------------------------------
     Load notifications
  ------------------------------------------------- */

  useEffect(() => {
    try {
      const savedNotifications =
        localStorage.getItem(
          NOTIFICATIONS_KEY
        );

      if (savedNotifications) {
        const parsed =
          JSON.parse(savedNotifications);

        if (Array.isArray(parsed)) {
          setNotifications(parsed);
        }
      }
    } catch (error) {
      console.error(
        "Failed to load notifications:",
        error
      );
    } finally {
      setNotificationsLoaded(true);
    }
  }, []);

  /* -------------------------------------------------
     Save notifications
  ------------------------------------------------- */

  useEffect(() => {
    if (!notificationsLoaded) {
      return;
    }

    try {
      localStorage.setItem(
        NOTIFICATIONS_KEY,
        JSON.stringify(notifications)
      );

      /*
        Same-tab real-time update
      */
      window.dispatchEvent(
        new CustomEvent(
          NOTIFICATIONS_UPDATED_EVENT,
          {
            detail: notifications,
          }
        )
      );
    } catch (error) {
      console.error(
        "Failed to save notifications:",
        error
      );
    }
  }, [
    notifications,
    notificationsLoaded,
  ]);

  /* -------------------------------------------------
     Add notification
  ------------------------------------------------- */

  const addNotification = (
    notificationData: Omit<
      Notification,
      "id" | "createdAt" | "read"
    >
  ) => {
    const newNotification: Notification = {
      ...notificationData,
      id: generateId(),
      read: false,
      createdAt: new Date().toISOString(),
    };

    setNotifications((prev) => [
      newNotification,
      ...prev,
    ]);
  };

  /* -------------------------------------------------
     Create appointment status notification
  ------------------------------------------------- */

  const createAppointmentStatusNotification = (
    appointment: Appointment,
    oldStatus: AppointmentStatus,
    newStatus: AppointmentStatus
  ) => {
    /*
      Ignore if status didn't actually change.
    */
    if (oldStatus === newStatus) {
      return;
    }

    const appointmentId =
      String(appointment.id);

    const patientId =
      getPatientId(appointment);

    const doctorId =
      getDoctorId(appointment);

    const doctorName =
      getDoctorName(appointment);

    const patientName =
      getPatientName(appointment);

    let type: NotificationType =
      "appointment";

    let title = "";
    let message = "";

    /* -----------------------------------------------
       CONFIRMED
    ------------------------------------------------ */

    if (newStatus === "confirmed") {
      type = "confirmation";

      title = "Appointment Confirmed";

      message = `${doctorName} has confirmed your appointment.`;
    }

    /* -----------------------------------------------
       CANCELLED
    ------------------------------------------------ */

    else if (newStatus === "cancelled") {
      type = "cancellation";

      title = "Appointment Cancelled";

      message = `Your appointment with ${doctorName} has been cancelled.`;

      if (appointment.cancellationReason) {
        message += ` Reason: ${appointment.cancellationReason}`;
      }
    }

    /* -----------------------------------------------
       REJECTED
    ------------------------------------------------ */

    else if (newStatus === "rejected") {
      type = "rejection";

      title = "Appointment Rejected";

      message = `Your appointment request with ${doctorName} has been rejected.`;

      if (appointment.rejectionReason) {
        message += ` Reason: ${appointment.rejectionReason}`;
      }
    }

    /* -----------------------------------------------
       RESCHEDULED
    ------------------------------------------------ */

    else if (
      newStatus === "pending" &&
      appointment.rescheduledDate
    ) {
      type = "reschedule";

      title = "Appointment Rescheduled";

      message = `${doctorName} has rescheduled your appointment. New date: ${appointment.rescheduledDate}`;

      if (appointment.rescheduledStartTime) {
        message += ` at ${appointment.rescheduledStartTime}`;
      }
    }

    /* -----------------------------------------------
       COMPLETED
    ------------------------------------------------ */

    else if (newStatus === "completed") {
      type = "appointment";

      title = "Appointment Completed";

      message = `Your appointment with ${doctorName} has been marked as completed.`;
    }

    /* -----------------------------------------------
       PENDING
    ------------------------------------------------ */

    else if (newStatus === "pending") {
      type = "appointment";

      title = "New Appointment Update";

      message = `Your appointment with ${doctorName} has been updated.`;
    }

    /*
      Safety check
    */
    if (!title || !message) {
      return;
    }

    /*
      Patient notification
    */
    if (patientId) {
      setNotifications((prev) => {
        /*
          Prevent duplicate notifications.

          Same appointment + same type + same message
          should not create duplicates.
        */
        const alreadyExists =
          prev.some(
            (notification) =>
              normalizeId(
                notification.appointmentId
              ) ===
                normalizeId(
                  appointmentId
                ) &&
              notification.type === type &&
              notification.message === message
          );

        if (alreadyExists) {
          return prev;
        }

        const newNotification: Notification = {
          id: generateId(),

          recipientId: patientId,

          senderId:
            doctorId || undefined,

          type,

          title,

          message,

          appointmentId,

          read: false,

          createdAt:
            new Date().toISOString(),
        };

        return [
          newNotification,
          ...prev,
        ];
      });
    }

    /*
      Doctor notification for patient-created
      appointment status changes where useful.
    */
    if (
      oldStatus === "pending" &&
      newStatus === "pending" &&
      doctorId
    ) {
      return;
    }

    /*
      Doctor gets notification when appointment
      becomes cancelled by patient, if cancellation
      is performed from patient side.
    */
    if (
      newStatus === "cancelled" &&
      doctorId
    ) {
      setNotifications((prev) => {
        const doctorMessage =
          `${patientName} has cancelled the appointment.`;

        const alreadyExists =
          prev.some(
            (notification) =>
              normalizeId(
                notification.appointmentId
              ) ===
                normalizeId(
                  appointmentId
                ) &&
              notification.recipientId ===
                doctorId &&
              notification.type ===
                "cancellation" &&
              notification.message ===
                doctorMessage
          );

        if (alreadyExists) {
          return prev;
        }

        const newNotification: Notification = {
          id: generateId(),

          recipientId: doctorId,

          senderId:
            patientId || undefined,

          type: "cancellation",

          title:
            "Appointment Cancelled",

          message:
            doctorMessage,

          appointmentId,

          read: false,

          createdAt:
            new Date().toISOString(),
        };

        return [
          newNotification,
          ...prev,
        ];
      });
    }
  };

  /* -------------------------------------------------
     Process appointments
  ------------------------------------------------- */

  const processAppointments = (
    appointments: Appointment[],
    shouldCreateNotifications: boolean
  ) => {
    const currentStatuses: Record<
      string,
      AppointmentStatus
    > = {};

    appointments.forEach(
      (appointment) => {
        const appointmentId =
          String(appointment.id);

        const currentStatus =
          appointment.status;

        currentStatuses[
          appointmentId
        ] = currentStatus;

        /*
          First initialization:

          We DON'T create notifications for
          appointments that already existed.

          This prevents duplicate notifications
          after page refresh.
        */
        if (
          !appointmentInitializedRef.current
        ) {
          return;
        }

        if (!shouldCreateNotifications) {
          return;
        }

        const oldStatus =
          previousAppointmentsRef.current[
            appointmentId
          ];

        /*
          New appointment.
          We don't create confirmation/cancellation
          notification simply because it was first seen.
        */
        if (!oldStatus) {
          return;
        }

        /*
          Status changed.
        */
        if (
          oldStatus !== currentStatus
        ) {
          createAppointmentStatusNotification(
            appointment,
            oldStatus,
            currentStatus
          );
        }
      }
    );

    previousAppointmentsRef.current =
      currentStatuses;

    appointmentInitializedRef.current =
      true;
  };

  /* -------------------------------------------------
     Initial appointment snapshot
  ------------------------------------------------- */

  useEffect(() => {
    try {
      const savedAppointments =
        localStorage.getItem(
          APPOINTMENTS_KEY
        );

      if (savedAppointments) {
        const parsed =
          JSON.parse(savedAppointments);

        if (Array.isArray(parsed)) {
          /*
            IMPORTANT:

            Initial data is only used as a snapshot.
            No notification is generated here.
          */
          const snapshot: Record<
            string,
            AppointmentStatus
          > = {};

          parsed.forEach(
            (appointment: Appointment) => {
              snapshot[
                String(appointment.id)
              ] = appointment.status;
            }
          );

          previousAppointmentsRef.current =
            snapshot;

          appointmentInitializedRef.current =
            true;
        }
      } else {
        appointmentInitializedRef.current =
          true;
      }
    } catch (error) {
      console.error(
        "Failed to initialize appointment notification tracking:",
        error
      );

      appointmentInitializedRef.current =
        true;
    }
  }, []);

  /* -------------------------------------------------
     Listen for AppointmentContext updates
  ------------------------------------------------- */

  useEffect(() => {
    const handleAppointmentsUpdated = (
      event: Event
    ) => {
      try {
        const customEvent =
          event as CustomEvent<
            Appointment[]
          >;

        const appointments =
          customEvent.detail;

        if (!Array.isArray(appointments)) {
          return;
        }

        processAppointments(
          appointments,
          true
        );
      } catch (error) {
        console.error(
          "Failed to process appointment update:",
          error
        );
      }
    };

    window.addEventListener(
      APPOINTMENTS_UPDATED_EVENT,
      handleAppointmentsUpdated
    );

    return () => {
      window.removeEventListener(
        APPOINTMENTS_UPDATED_EVENT,
        handleAppointmentsUpdated
      );
    };
  }, []);

  /* -------------------------------------------------
     Cross-tab appointment updates
  ------------------------------------------------- */

  useEffect(() => {
    const handleStorage = (
      event: StorageEvent
    ) => {
      /*
        Appointment changed in another tab.
      */
      if (
        event.key === APPOINTMENTS_KEY &&
        event.newValue
      ) {
        try {
          const appointments =
            JSON.parse(
              event.newValue
            );

          if (!Array.isArray(appointments)) {
            return;
          }

          processAppointments(
            appointments,
            true
          );
        } catch (error) {
          console.error(
            "Failed to process cross-tab appointment update:",
            error
          );
        }
      }

      /*
        Notifications changed in another tab.
      */
      if (
        event.key ===
          NOTIFICATIONS_KEY &&
        event.newValue
      ) {
        try {
          const parsed =
            JSON.parse(
              event.newValue
            );

          if (Array.isArray(parsed)) {
            setNotifications(
              parsed
            );
          }
        } catch (error) {
          console.error(
            "Failed to sync notifications:",
            error
          );
        }
      }
    };

    window.addEventListener(
      "storage",
      handleStorage
    );

    return () => {
      window.removeEventListener(
        "storage",
        handleStorage
      );
    };
  }, []);

  /* -------------------------------------------------
     Same-tab notification sync
  ------------------------------------------------- */

  useEffect(() => {
    const handleNotificationsUpdated = (
      event: Event
    ) => {
      const customEvent =
        event as CustomEvent<
          Notification[]
        >;

      if (
        Array.isArray(
          customEvent.detail
        )
      ) {
        /*
          Don't unnecessarily update state if
          this event came from our own state.
        */
        return;
      }
    };

    window.addEventListener(
      NOTIFICATIONS_UPDATED_EVENT,
      handleNotificationsUpdated
    );

    return () => {
      window.removeEventListener(
        NOTIFICATIONS_UPDATED_EVENT,
        handleNotificationsUpdated
      );
    };
  }, []);

  /* -------------------------------------------------
     Mark one notification as read
  ------------------------------------------------- */

  const markNotificationRead = (
    notificationId: string
  ) => {
    setNotifications((prev) =>
      prev.map(
        (notification) =>
          notification.id ===
          notificationId
            ? {
                ...notification,
                read: true,
              }
            : notification
      )
    );
  };

  /* -------------------------------------------------
     Mark all notifications as read
  ------------------------------------------------- */

  const markAllNotificationsRead = (
    recipientId: string
  ) => {
    const normalizedRecipientId =
      normalizeId(recipientId);

    setNotifications((prev) =>
      prev.map(
        (notification) =>
          normalizeId(
            notification.recipientId
          ) ===
            normalizedRecipientId
            ? {
                ...notification,
                read: true,
              }
            : notification
      )
    );
  };

  /* -------------------------------------------------
     Delete notification
  ------------------------------------------------- */

  const deleteNotification = (
    notificationId: string
  ) => {
    setNotifications((prev) =>
      prev.filter(
        (notification) =>
          notification.id !==
          notificationId
      )
    );
  };

  /* -------------------------------------------------
     Get user notifications
  ------------------------------------------------- */

  const getUserNotifications = (
    recipientId: string
  ) => {
    const normalizedRecipientId =
      normalizeId(recipientId);

    return notifications.filter(
      (notification) =>
        normalizeId(
          notification.recipientId
        ) === normalizedRecipientId
    );
  };

  /* -------------------------------------------------
     Get unread count
  ------------------------------------------------- */

  const getUnreadCount = (
    recipientId: string
  ) => {
    const normalizedRecipientId =
      normalizeId(recipientId);

    return notifications.filter(
      (notification) =>
        normalizeId(
          notification.recipientId
        ) === normalizedRecipientId &&
        !notification.read
    ).length;
  };

  /* -------------------------------------------------
     Provider
  ------------------------------------------------- */

  return (
    <NotificationContext.Provider
      value={{
        notifications,

        addNotification,

        markNotificationRead,

        markAllNotificationsRead,

        deleteNotification,

        getUserNotifications,

        getUnreadCount,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

/* ---------------------------------------------------
   Hook
--------------------------------------------------- */

export function useNotifications() {
  const context = useContext(
    NotificationContext
  );

  if (!context) {
    throw new Error(
      "useNotifications must be used inside NotificationProvider"
    );
  }

  return context;
}