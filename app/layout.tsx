import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "OjaVendor | Find trusted local services",
    template: "%s | OjaVendor",
  },
  description:
    "Find and book trusted local service businesses across Nigeria with OjaVendor.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-NG">
      <body>{children}</body>
    </html>
  );
}
