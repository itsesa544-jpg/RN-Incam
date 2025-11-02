
"use client";
import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Inter } from "next/font/google";
import { AuthProvider } from "@/context/auth-context";

const inter = Inter({ 
  subsets: ["latin"],
  variable: "--font-sans" 
});

// export const metadata: Metadata = {
//   title: "TikTok Bangla Booster",
//   description: "Boost your TikTok presence in Bangladesh.",
// };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`font-sans antialiased ${inter.variable} dark`}>
        <AuthProvider>
          {children}
        </AuthProvider>
        <Toaster />
      </body>
    </html>
  );
}
