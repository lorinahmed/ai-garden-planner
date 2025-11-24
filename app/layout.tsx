import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Garden Planner",
  description: "Plan your garden and plot layout",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
