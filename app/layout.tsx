import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

// Dark-blue appearance shared by every embedded Clerk component so the auth UI
// matches the app's radial-gradient / blue-glow look.
const clerkAppearance = {
  variables: {
    colorPrimary: "#3b82f6",
    colorBackground: "#0b1730",
    colorInputBackground: "#0f1f3d",
    colorText: "#f4f4f5",
    colorInputText: "#f4f4f5",
    colorTextSecondary: "#9ca3af",
    borderRadius: "0.75rem",
  },
} as const;

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Analizador de Feedback",
  description:
    "Clasifica feedback de usuarios en categorías accionables con sentimiento y justificación.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ClerkProvider appearance={clerkAppearance}>{children}</ClerkProvider>
      </body>
    </html>
  );
}
