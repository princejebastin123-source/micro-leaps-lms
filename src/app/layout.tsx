import type { Metadata } from "next";
import { Nunito } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
});

const brother1816 = localFont({
  variable: "--font-brother",
  src: [
    {
      path: "./fonts/Brother_1816_Printed_Regular.otf",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/Brother_1816_Printed_Bold.otf",
      weight: "700",
      style: "normal",
    },
  ],
});

export const metadata: Metadata = {
  title: "Micro Leaps LMS",
  description: "Student portal for Micro Leaps",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${nunito.variable} ${brother1816.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}