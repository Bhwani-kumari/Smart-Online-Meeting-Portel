import './globals.css';
import type { Metadata } from "next";
import ClientLayout from './ClientLayout';

export const metadata: Metadata = {
  title: "My Metting App",
  description: "Hotel Management Dashboard using Next.js + Tailwind + TypeScript",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}
 