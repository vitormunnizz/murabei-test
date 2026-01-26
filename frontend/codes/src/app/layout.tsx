import "./globals.css";
import { ReactNode } from "react";

// Root layout wrapper for the application
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="p-6">{children}</body>
    </html>
  );
}