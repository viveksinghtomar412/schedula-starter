"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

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

export function NotificationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [notifications, setNotifications] =
    useState<Notification[]>([]);

  // Load notifications
  useEffect(() => {
    try {
      const savedNotifications =
        localStorage.getItem(
          NOTIFICATIONS_KEY
        );

      if (savedNotifications) {
        setNotifications(
          JSON.parse(savedNotifications)
        );
      }
    } catch (error) {
      console.error(
        "Failed to load notifications:",
        error
      );
    }
  }, []);

  // Save notifications
  useEffect(() => {
    localStorage.setItem(
      NOTIFICATIONS_KEY,
      JSON.stringify(notifications)
    );
  }, [notifications]);

  // Generate unique ID
  const generateId = () => {
    return `notification_${Date.now()}_${Math.random()
      .toString(36)
      .substring(2, 8)}`;
  };

  // Add notification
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

  // Mark one notification as read
  const markNotificationRead = (
    notificationId: string
  ) => {
    setNotifications((prev) =>
      prev.map((notification) =>
        notification.id === notificationId
          ? {
              ...notification,
              read: true,
            }
          : notification
      )
    );
  };

  // Mark all user notifications as read
  const markAllNotificationsRead = (
    recipientId: string
  ) => {
    setNotifications((prev) =>
      prev.map((notification) =>
        notification.recipientId === recipientId
          ? {
              ...notification,
              read: true,
            }
          : notification
      )
    );
  };

  // Delete notification
  const deleteNotification = (
    notificationId: string
  ) => {
    setNotifications((prev) =>
      prev.filter(
        (notification) =>
          notification.id !== notificationId
      )
    );
  };

  // Get notifications for specific user
  const getUserNotifications = (
    recipientId: string
  ) => {
    return notifications.filter(
      (notification) =>
        notification.recipientId === recipientId
    );
  };

  // Get unread notification count
  const getUnreadCount = (
    recipientId: string
  ) => {
    return notifications.filter(
      (notification) =>
        notification.recipientId === recipientId &&
        !notification.read
    ).length;
  };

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