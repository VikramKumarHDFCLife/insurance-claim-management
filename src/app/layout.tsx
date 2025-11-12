import type { Metadata } from "next";
import "./globals.css";
import "@hdfclife-insurance/one-x-ui/styles.css";

export const metadata: Metadata = {
  title: "IntelliClaim - Insurance Management",
  description: "HDFC Life Insurance Claim Management System",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
