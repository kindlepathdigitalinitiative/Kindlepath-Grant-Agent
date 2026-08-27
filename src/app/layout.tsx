import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kindlepath Grant Intelligence",
  description: "Funding and opportunity intelligence for Kindlepath.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
