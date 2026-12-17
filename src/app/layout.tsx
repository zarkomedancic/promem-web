import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { LanguageProvider } from "@/context/LanguageContext";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Promem",
  description:
    "Za tvrtke koje su prerasle improvizaciju. Detektiramo skrivene operativne gubitke, zatvaramo sigurnosne i financijske pukotine te gradimo sustave koji rade bez vas.",
  icons: {
    icon: [
      { url: "/promem-icon-v7.svg?v=7", type: "image/svg+xml" },
      { url: "/promem-icon-32-v6.png?v=7", sizes: "32x32", type: "image/png" },
    ],
    shortcut: "/promem-icon-v7.svg?v=7",
    apple: [
      { url: "/promem-apple-v6.png?v=7", sizes: "180x180", type: "image/png" },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="hr"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <LanguageProvider>{children}</LanguageProvider>
        <Analytics />
      </body>
    </html>
  );
}
