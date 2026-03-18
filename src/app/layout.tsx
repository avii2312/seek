import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider } from "@/lib/auth-context";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Seekho ~ swap skills, grow together",
  description: "Match with people who teach what you wanna learn. Swap skills, earn karma, level up.",
  keywords: ["Seekho", "skill exchange", "learn", "teach", "Gen Z", "peer learning", "karma"],
  authors: [{ name: "Seekho" }],
  openGraph: {
    title: "Seekho ~ swap skills, grow together",
    description: "Match with people who teach what you wanna learn. Swap skills, earn karma, level up.",
    siteName: "Seekho",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <AuthProvider>
          {children}
        </AuthProvider>
        <Toaster />
      </body>
    </html>
  );
}
