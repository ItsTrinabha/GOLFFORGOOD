import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Golf for Good",
  description: "Subscription golf platform blending score tracking, prize draws, and charity fundraising.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
