import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Your Name | Developer Portfolio",
  description:
    "Full-stack developer specializing in modern web applications. View my projects, skills, and experience.",
  keywords: [
    "developer portfolio",
    "web developer",
    "full-stack developer",
    "react developer",
    "nextjs portfolio",
  ],
  openGraph: {
    title: "Your Name | Developer Portfolio",
    description:
      "Full-stack developer specializing in modern web applications.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.className} bg-white text-gray-900 dark:bg-slate-900 dark:text-gray-100 antialiased transition-colors duration-300`}
      >
        {children}
      </body>
    </html>
  );
}
