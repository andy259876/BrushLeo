import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cepilla a Michi",
  description: "Mini juego casual para cepillar a un michi sin que te descubra.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
