import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Auria.io · Generador de documentos explicativos",
  description:
    "Hablá, elegí un formato y obtené un documento HTML profesional generado con IA. Flujos, mapas conceptuales, SOPs, comparativas y más.",
  applicationName: "Auria",
  authors: [{ name: "Auria.io" }],
  keywords: [
    "auria",
    "documentos",
    "ia",
    "claude",
    "audio a documento",
    "flujos",
    "sop",
    "mapas conceptuales",
  ],
  openGraph: {
    title: "Auria.io · Generador de documentos explicativos",
    description:
      "Hablá, elegí un formato y obtené un documento HTML profesional.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#7c3aed",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
