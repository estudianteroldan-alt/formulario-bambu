import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const jetBrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://formulario-bambu.vercel.app"),
  title: "Fundambiente | Registro Comunitario de Bambú en Venezuela",
  description:
    "Plataforma institucional de Fundambiente para la documentación y registro comunitario de especies de bambú en Venezuela.",
  openGraph: {
    type: "website",
    locale: "es_VE",
    url: "https://formulario-bambu.vercel.app",
    siteName: "Fundambiente · Registro de Bambú",
    title: "Fundambiente | Registro Comunitario de Bambú en Venezuela",
    description:
      "Plataforma institucional de Fundambiente para la documentación y registro comunitario de especies de bambú en Venezuela.",
    images: [
      {
        url: "/images/og-bambu.png",
        width: 512,
        height: 512,
        alt: "Fundambiente · Registro Comunitario de Bambú en Venezuela",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "Fundambiente | Registro Comunitario de Bambú en Venezuela",
    description:
      "Plataforma institucional de Fundambiente para la documentación y registro comunitario de especies de bambú en Venezuela.",
    images: ["/images/og-bambu.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${plusJakarta.variable} ${jetBrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#f5f8f5] text-slate-900">
        {children}
      </body>
    </html>
  );
}
