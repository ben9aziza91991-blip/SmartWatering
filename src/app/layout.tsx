import type { Metadata } from "next";
import "./globals.css";


export const metadata: Metadata = {
  title: "TerraSense | Field Dashboard",
  description: "IoT sensor readings and water pump controls for smart agriculture.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}