import type { Metadata } from "next";

import { AuthProvider } from "../Context/AuthContext";
import { AppointmentProvider } from "../Context/AppointmentContext";
import { NotificationProvider } from "../Context/NotificationContext";

import "./globals.css";

export const metadata: Metadata = {
  title: "MediCare Portal",
  description: "Online Doctor & Patient Healthcare Portal",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <AppointmentProvider>
            <NotificationProvider>
              {children}
            </NotificationProvider>
          </AppointmentProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
