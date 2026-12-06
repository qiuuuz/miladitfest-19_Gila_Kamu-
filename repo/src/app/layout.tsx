import type { Metadata, Viewport } from "next";
import { bricolage, jakarta } from "@/lib/fonts";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Providers } from "@/components/layout/Providers";
import "@/styles/globals.css";

export const viewport: Viewport = {
  themeColor: "#0B63F6",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "BlocoreX — Temukan Komunitas. Mulai Berkontribusi.",
  description:
    "Platform penemuan dan partisipasi komunitas lokal berbasis web di Kota Pekanbaru (SDG 11 — Sustainable Cities and Communities).",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "BlocoreX",
  },
  icons: {
    apple: "/icons/icon-192.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${bricolage.variable} ${jakarta.variable}`}>
      <body className="min-h-screen antialiased flex flex-col selection:bg-[var(--brand-600)] selection:text-white">
        <Providers>
          <Navbar />
          <main className="flex-1 flex flex-col w-full">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
