import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
// AppointmentProvider Context Import
import { AppointmentProvider } from "../context/AppointmentContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Schedula | Appointment operations starter",
  description: "A production-minded starter for doctor appointment booking workflows.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {/* Children wrapped with AppointmentProvider */}
        <AppointmentProvider>
          {children}
        </AppointmentProvider>
      </body>
    </html>
  );
}