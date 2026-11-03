import type { Metadata, Viewport } from "next";
import "./globals.css";
import AuthProvider from "@/components/layout/AuthProvider";
import ServiceWorkerRegister from "@/components/layout/ServiceWorkerRegister";

export const metadata: Metadata = {
  title: "Pilah - Atur Uang dengan Tenang",
  description:
    "Pilah adalah asisten keuangan berbasis web yang membantu generasi muda melacak pengeluaran dengan pendekatan aturan 50/30/20. Tenangkan pikiranmu, pilah uangmu.",
  keywords: [
    "keuangan",
    "budgeting",
    "50/30/20",
    "financial planning",
    "money management",
    "Pilah",
  ],
  authors: [{ name: "Pilah Team" }],
  manifest: "/manifest.json",
  icons: {
    icon: "/icons/icon-192.png",
    apple: "/icons/icon-192.png",
  },
  openGraph: {
    title: "Pilah - Atur Uang dengan Tenang",
    description:
      "Asisten keuangan dengan pendekatan 50/30/20 untuk generasi muda.",
    type: "website",
    locale: "id_ID",
    siteName: "Pilah",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#F7F5F0",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <head>
        <link
          rel="preconnect"
          href="https://fonts.googleapis.com"
        />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">
        <AuthProvider>{children}</AuthProvider>
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
