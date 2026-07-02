import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Tito AI — مساعدك الذكي للدراسة",
  description:
    "Tito AI - مساعد ذكاء اصطناعي مصري مخصص للطلاب. شرح، حل مسائل، تلخيص، إنشاء مشاريع كاملة. طوره محمود @MCV_M.",
  keywords: [
    "Tito AI",
    "ذكاء اصطناعي",
    "طلاب",
    "مساعد ذكي",
    "تعليم",
    "Mahmoud MCV_M",
  ],
  authors: [{ name: "Mahmoud", url: "https://t.me/MCV_M" }],
  icons: {
    icon: "/logo.svg",
  },
  openGraph: {
    title: "Tito AI — مساعدك الذكي للدراسة",
    description: "مساعد ذكاء اصطناعي مصري مخصص للطلاب. طوره محمود @MCV_M.",
    siteName: "Tito AI",
    type: "website",
    locale: "ar_EG",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} antialiased bg-background text-foreground`}
      >
        {/* Puter.js - loaded once, used for free-tier AI models (no API key) */}
        <Script src="https://js.puter.com/v2/" strategy="afterInteractive" />
        {children}
        <Toaster />
        <Sonner position="top-center" richColors closeButton />
      </body>
    </html>
  );
}
