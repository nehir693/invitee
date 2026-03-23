import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Premium Invitation App",
  description: "Animated invitation builder with countdown"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}