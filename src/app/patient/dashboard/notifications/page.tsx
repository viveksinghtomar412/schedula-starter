
"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Bell,
  BellRing,
  Calendar,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock3,
  FileText,
  Info,
  RefreshCw,
  X,
  XCircle,
} from "lucide-react";

import { useAuth } from "../../../../Context/AuthContext";
import {
  Notification,
  useNotifications,
} from "../../../../Context/NotificationContext";

type FilterType = "all" | "unread" | "reschedule" | "appointment";

export default function PatientNotificationsPage() {
  const { currentUser } = useAuth();

  const {
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
  } = useNotifications();

  const [filter, setFilter] = useState<FilterType>("all");
  const [visibleNotifications, setVisibleNotifications] = useState<
    Notification[]
  >([]);

  const patientId = String(
    currentUser?.id || currentUser?.email || ""
  )
    .trim()
    .toLowerCase();

  const patientNotifications = useMemo(() => {
    return notifications
      .filter(
        (notification) =>
          String(notification.recipientId).trim().toLowerCase() === patientId
      )
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      );
  }, [notifications, patientId]);

  const totalCount = patientNotifications.length;

  const unreadCount = patientNotifications.filter(
    (notification) => !notification.read
  ).length;

  const rescheduledCount = patientNotifications.filter(
    (notification) => notification.type === "reschedule"
  ).length;

  const appointmentCount = patientNotifications.filter(
    (notification) =>
      notification.type === "appointment" ||
      notification.type === "confirmation" ||
      notification.type === "cancellation" ||
      notification.type === "rejection"
  ).length;

  const filteredNotifications = useMemo(() => {
    if (filter === "unread") {
      return patientNotifications.filter(
        (notification) => !notification.read
      );
    }

    if (filter === "reschedule") {
      return patientNotifications.filter(
        (notification) => notification.type === "reschedule"
      );
    }

    if (filter === "appointment") {
      return patientNotifications.filter(
        (notification) =>
          notification.type === "appointment" ||
          notification.type === "confirmation" ||
          notification.type === "cancellation" ||
          notification.type === "rejection"
      );
    }

    return patientNotifications;
  }, [patientNotifications, filter]);

  useEffect(() => {
    setVisibleNotifications(filteredNotifications);
  }, [filteredNotifications]);

  useEffect(() => {
    const handleNotificationUpdate = () => {
      const updated = notifications
        .filter(
          (notification) =>
            String(notification.recipientId).trim().toLowerCase() ===
            patientId
        )
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime()
        );

      let result = updated;

      if (filter === "unread") {
        result = updated.filter(
          (notification) => !notification.read
        );
      }

      if (filter === "reschedule") {
        result = updated.filter(
          (notification) => notification.type === "reschedule"
        );
      }

      if (filter === "appointment") {
        result = updated.filter(
          (notification) =>
            notification.type === "appointment" ||
            notification.type === "confirmation" ||
            notification.type === "cancellation" ||
            notification.type === "rejection"
        );
      }

      setVisibleNotifications(result);
    };

    window.addEventListener(
      "medicare-notifications-updated",
      handleNotificationUpdate
    );

    return () => {
      window.removeEventListener(
        "medicare-notifications-updated",
        handleNotificationUpdate
      );
    };
  }, [notifications, patientId, filter]);

  const handleDelete = (notificationId: string) => {
    deleteNotification(notificationId);

    setVisibleNotifications((prev) =>
      prev.filter((notification) => notification.id !== notificationId)
    );
  };

  const handleRead = (notification: Notification) => {
    if (!notification.read) {
      markNotificationRead(notification.id);
    }
  };

  const handleMarkAllRead = () => {
    if (patientId) {
      markAllNotificationsRead(patientId);
    }
  };

  const getNotificationStyle = (
    type: Notification["type"]
  ) => {
    switch (type) {
      case "reschedule":
        return {
          icon: RefreshCw,
          iconBg: "bg-gradient-to-br from-violet-500 to-indigo-600",
          iconColor: "text-white",
          border: "border-violet-200",
          title: "text-violet-800",
          badge: "RESCHEDULED",
          badgeBg: "bg-violet-100",
          badgeColor: "text-violet-700",
          accent: "from-violet-500 via-indigo-500 to-blue-500",
        };

      case "cancellation":
        return {
          icon: XCircle,
          iconBg: "bg-gradient-to-br from-red-500 to-rose-600",
          iconColor: "text-white",
          border: "border-red-200",
          title: "text-red-800",
          badge: "CANCELLED",
          badgeBg: "bg-red-100",
          badgeColor: "text-red-700",
          accent: "from-red-500 to-rose-500",
        };

      case "confirmation":
        return {
          icon: CheckCircle2,
          iconBg: "bg-gradient-to-br from-emerald-500 to-green-600",
          iconColor: "text-white",
          border: "border-emerald-200",
          title: "text-emerald-800",
          badge: "CONFIRMED",
          badgeBg: "bg-emerald-100",
          badgeColor: "text-emerald-700",
          accent: "from-emerald-500 to-green-500",
        };

      case "rejection":
        return {
          icon: XCircle,
          iconBg: "bg-gradient-to-br from-orange-500 to-amber-600",
          iconColor: "text-white",
          border: "border-orange-200",
          title: "text-orange-800",
          badge: "REJECTED",
          badgeBg: "bg-orange-100",
          badgeColor: "text-orange-700",
          accent: "from-orange-500 to-amber-500",
        };

      case "prescription":
        return {
          icon: FileText,
          iconBg: "bg-gradient-to-br from-purple-500 to-fuchsia-600",
          iconColor: "text-white",
          border: "border-purple-200",
          title: "text-purple-800",
          badge: "PRESCRIPTION",
          badgeBg: "bg-purple-100",
          badgeColor: "text-purple-700",
          accent: "from-purple-500 to-fuchsia-500",
        };

      case "appointment":
        return {
          icon: CalendarClock,
          iconBg: "bg-gradient-to-br from-blue-500 to-cyan-600",
          iconColor: "text-white",
          border: "border-blue-200",
          title: "text-blue-800",
          badge: "APPOINTMENT",
          badgeBg: "bg-blue-100",
          badgeColor: "text-blue-700",
          accent: "from-blue-500 to-cyan-500",
        };

      default:
        return {
          icon: Bell,
          iconBg: "bg-gradient-to-br from-slate-500 to-gray-600",
          iconColor: "text-white",
          border: "border-gray-200",
          title: "text-gray-800",
          badge: "UPDATE",
          badgeBg: "bg-gray-100",
          badgeColor: "text-gray-700",
          accent: "from-gray-500 to-slate-500",
        };
    }
  };

  const formatTime = (createdAt: string) => {
    try {
      return new Date(createdAt).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "";
    }
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center px-4">
        <div className="w-full max-w-md bg-white rounded-3xl border border-gray-200 shadow-xl p-10 text-center">
          <div className="w-20 h-20 mx-auto rounded-3xl bg-blue-100 flex items-center justify-center mb-5">
            <Bell className="w-10 h-10 text-blue-600" />
          </div>

          <h2 className="text-2xl font-bold text-gray-800">
            Please login first
          </h2>

          <p className="text-gray-500 mt-2">
            Login to view your notifications.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/50 to-violet-50/50 p-4 md:p-6">
      <div className="max-w-6xl mx-auto">

        {/* HERO */}
        <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-indigo-600 via-blue-600 to-violet-600 shadow-2xl mb-6">
          <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -bottom-28 -left-20 w-72 h-72 rounded-full bg-violet-400/20 blur-3xl" />
          <div className="absolute top-1/2 right-1/3 w-32 h-32 rounded-full bg-blue-300/10 blur-2xl" />

          <div className="relative p-6 md:p-8 lg:p-10">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-7">

              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="w-16 h-16 rounded-2xl bg-white/15 border border-white/20 backdrop-blur-xl flex items-center justify-center shadow-lg">
                    <BellRing className="w-8 h-8 text-white" />
                  </div>

                  {unreadCount > 0 && (
                    <span className="absolute -top-2 -right-2 min-w-6 h-6 px-1.5 rounded-full bg-red-500 border-2 border-indigo-600 text-white text-[10px] font-bold flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </div>

                <div>
                  <p className="text-blue-100 text-sm font-medium">
                    Patient Dashboard
                  </p>

                  <h1 className="text-3xl md:text-4xl font-bold text-white mt-1">
                    Notifications
                  </h1>

                  <p className="text-blue-100 text-sm md:text-base mt-2">
                    Important updates from your healthcare journey
                  </p>
                </div>
              </div>

              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  className="self-start lg:self-center inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-indigo-700 font-semibold text-sm shadow-xl hover:bg-blue-50 hover:-translate-y-0.5 active:scale-95 transition-all"
                >
                  <Check className="w-4 h-4" />
                  Mark all as read
                </button>
              )}
            </div>

            {/* STATS */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-8">

              <div className="rounded-2xl bg-white/10 border border-white/10 backdrop-blur-xl p-4">
                <p className="text-blue-100 text-xs font-medium">
                  Total
                </p>
                <p className="text-2xl font-bold text-white mt-1">
                  {totalCount}
                </p>
              </div>

              <div className="rounded-2xl bg-white/10 border border-white/10 backdrop-blur-xl p-4">
                <p className="text-blue-100 text-xs font-medium">
                  Unread
                </p>
                <p className="text-2xl font-bold text-white mt-1">
                  {unreadCount}
                </p>
              </div>

              <div className="rounded-2xl bg-white/10 border border-white/10 backdrop-blur-xl p-4">
                <p className="text-blue-100 text-xs font-medium">
                  Rescheduled
                </p>
                <p className="text-2xl font-bold text-white mt-1">
                  {rescheduledCount}
                </p>
              </div>

              <div className="rounded-2xl bg-white/10 border border-white/10 backdrop-blur-xl p-4">
                <p className="text-blue-100 text-xs font-medium">
                  Appointment Updates
                </p>
                <p className="text-2xl font-bold text-white mt-1">
                  {appointmentCount}
                </p>
              </div>

            </div>
          </div>
        </section>

        {/* FILTERS */}
        <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-2 mb-6">
          <div className="flex gap-2 overflow-x-auto">

            {[
              {
                id: "all" as FilterType,
                label: "All",
                count: totalCount,
                icon: Bell,
              },
              {
                id: "unread" as FilterType,
                label: "Unread",
                count: unreadCount,
                icon: BellRing,
              },
              {
                id: "reschedule" as FilterType,
                label: "Rescheduled",
                count: rescheduledCount,
                icon: RefreshCw,
              },
              {
                id: "appointment" as FilterType,
                label: "Appointments",
                count: appointmentCount,
                icon: Calendar,
              },
            ].map((item) => {
              const Icon = item.icon;
              const active = filter === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => setFilter(item.id)}
                  className={`flex-shrink-0 flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                    active
                      ? "bg-indigo-600 text-white shadow-md"
                      : "text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  <Icon className="w-4 h-4" />

                  {item.label}

                  <span
                    className={`min-w-5 h-5 px-1.5 rounded-full flex items-center justify-center text-[10px] ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {item.count}
                  </span>
                </button>
              );
            })}

          </div>
        </section>

        {/* NOTIFICATIONS */}
        {visibleNotifications.length === 0 ? (
          <section className="bg-white rounded-3xl border border-gray-200 shadow-sm p-12 md:p-16 text-center">
            <div className="w-24 h-24 mx-auto rounded-3xl bg-gradient-to-br from-blue-50 to-violet-100 flex items-center justify-center mb-6">
              <Bell className="w-11 h-11 text-indigo-400" />
            </div>

            <h2 className="text-2xl font-bold text-gray-800">
              {filter === "all"
                ? "You're all caught up!"
                : "Nothing here yet"}
            </h2>

            <p className="max-w-md mx-auto text-gray-500 mt-2 leading-relaxed">
              {filter === "all"
                ? "We'll notify you when there is an important update about your appointments."
                : "There are no notifications in this category right now."}
            </p>
          </section>
        ) : (
          <div className="space-y-5">

            {visibleNotifications.map((notification) => {
              const style = getNotificationStyle(notification.type);
              const Icon = style.icon;

              const isRescheduled =
                notification.type === "reschedule";

              const isCancelled =
                notification.type === "cancellation";

              return (
                <article
                  key={notification.id}
                  onClick={() => handleRead(notification)}
                  className={`group relative overflow-hidden bg-white rounded-3xl border ${style.border} shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer ${
                    !notification.read
                      ? "ring-1 ring-indigo-100"
                      : ""
                  }`}
                >

                  {/* TOP ACCENT */}
                  <div
                    className={`h-1 w-full bg-gradient-to-r ${style.accent}`}
                  />

                  {/* UNREAD */}
                  {!notification.read && (
                    <div className="absolute left-0 top-1 bottom-0 w-1 bg-indigo-600" />
                  )}

                  <div className="p-5 md:p-6">

                    <div className="flex items-start gap-4">

                      {/* ICON */}
                      <div
                        className={`flex-shrink-0 w-14 h-14 rounded-2xl ${style.iconBg} ${style.iconColor} flex items-center justify-center shadow-md ${
                          isRescheduled ? "animate-pulse" : ""
                        }`}
                      >
                        <Icon className="w-6 h-6" />
                      </div>

                      {/* CONTENT */}
                      <div className="flex-1 min-w-0 pr-9">

                        <div className="flex flex-wrap items-center gap-2">

                          <h3
                            className={`text-base md:text-lg font-bold ${style.title}`}
                          >
                            {notification.title}
                          </h3>

                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold tracking-wider ${style.badgeBg} ${style.badgeColor}`}
                          >
                            {style.badge}
                          </span>

                          {!notification.read && (
                            <span className="flex items-center gap-1 px-2 py-1 rounded-full bg-blue-50 text-blue-600 text-[10px] font-bold">
                              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                              NEW
                            </span>
                          )}

                        </div>

                        <p className="mt-3 text-gray-700 text-sm md:text-base leading-relaxed">
                          {notification.message}
                        </p>

                        {/* RESCHEDULED */}
                        {isRescheduled && (
                          <div className="mt-5 relative overflow-hidden rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50 via-indigo-50 to-blue-50">

                            <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-violet-200/30 blur-2xl" />

                            <div className="relative p-4 md:p-5">

                              <div className="flex items-center gap-3 mb-4">

                                <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center">
                                  <CalendarClock className="w-5 h-5 text-violet-600" />
                                </div>

                                <div>
                                  <p className="text-[11px] font-extrabold uppercase tracking-widest text-violet-600">
                                    Appointment Update
                                  </p>

                                  <p className="text-sm md:text-base font-bold text-gray-800">
                                    Your appointment has been rescheduled
                                  </p>
                                </div>

                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

                                <div className="rounded-xl bg-white border border-violet-100 p-4">
                                  <p className="text-[10px] uppercase tracking-wide text-gray-400 font-bold">
                                    Current Status
                                  </p>

                                  <div className="flex items-center gap-2 mt-2">
                                    <RefreshCw className="w-4 h-4 text-violet-600" />

                                    <span className="text-sm font-bold text-violet-700">
                                      Rescheduled
                                    </span>
                                  </div>
                                </div>

                                <div className="rounded-xl bg-white border border-violet-100 p-4">
                                  <p className="text-[10px] uppercase tracking-wide text-gray-400 font-bold">
                                    Next Step
                                  </p>

                                  <div className="flex items-center gap-2 mt-2">
                                    <span className="text-sm font-bold text-gray-700">
                                      Check new appointment time
                                    </span>

                                    <ChevronRight className="w-4 h-4 text-violet-400" />
                                  </div>
                                </div>

                              </div>

                              <div className="mt-3 flex items-start gap-2 text-xs text-violet-700 bg-white/70 rounded-xl p-3">
                                <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />

                                <span>
                                  Your doctor has changed the appointment
                                  schedule. Please check the appointments
                                  page for the latest date and time.
                                </span>
                              </div>

                            </div>
                          </div>
                        )}

                        {/* CANCELLED */}
                        {isCancelled && (
                          <div className="mt-4 flex items-start gap-3 rounded-2xl border border-red-100 bg-red-50 p-4">

                            <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center flex-shrink-0">
                              <XCircle className="w-5 h-5 text-red-500" />
                            </div>

                            <div>
                              <p className="text-sm font-bold text-red-700">
                                Appointment Cancelled
                              </p>

                              <p className="text-xs text-red-600 mt-1">
                                This appointment is no longer active.
                              </p>
                            </div>

                          </div>
                        )}

                        {/* META */}
                        <div className="mt-4 flex flex-wrap gap-2">

                          {notification.appointmentId && (
                            <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-gray-50 border border-gray-100">
                              <FileText className="w-3.5 h-3.5 text-gray-400" />

                              <span className="text-[11px] text-gray-400">
                                Appointment
                              </span>

                              <span className="text-[11px] font-bold text-gray-600">
                                #{notification.appointmentId}
                              </span>
                            </div>
                          )}

                          <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-gray-50 border border-gray-100">
                            <Clock3 className="w-3.5 h-3.5 text-gray-400" />

                            <span className="text-[11px] text-gray-500">
                              {formatTime(notification.createdAt)}
                            </span>
                          </div>

                        </div>

                      </div>

                      {/* DELETE */}
                      <button
                        type="button"
                        aria-label="Remove notification"
                        title="Remove notification"
                        onClick={(event) => {
                          event.stopPropagation();
                          handleDelete(notification.id);
                        }}
                        className="absolute top-5 right-5 w-9 h-9 rounded-xl bg-white border border-gray-100 text-gray-400 flex items-center justify-center opacity-70 group-hover:opacity-100 hover:text-red-600 hover:bg-red-50 hover:border-red-100 active:scale-90 transition-all shadow-sm"
                      >
                        <X className="w-4 h-4" />
                      </button>

                    </div>
                  </div>
                </article>
              );
            })}

          </div>
        )}

        {/* FOOTER */}
        {visibleNotifications.length > 0 && (
          <div className="flex items-center justify-center gap-2 py-8 text-xs text-gray-400">
            <Bell className="w-3.5 h-3.5" />
            Your notifications update automatically
          </div>
        )}

      </div>
    </div>
  );
}
