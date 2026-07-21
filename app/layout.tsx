import type { Metadata } from "next";
import { AppLoadingSplash } from "@/components/AppLoadingSplash";
import "./globals.css";

export const metadata: Metadata = {
  title: "Biryani Bites",
  description: "Mobile ordering for Biryani Bites",
  manifest: "/manifest.webmanifest"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <AppLoadingSplash />
        {children}
      </body>
    </html>
  );
}
