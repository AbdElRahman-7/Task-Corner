import type { Metadata } from "next";
import "./tailwind.css";
import "./globals.scss";
import AppProviders from "@components/layout/AppProviders";

export const metadata: Metadata = {
  title: "TaskCorner | Smart Kanban Board",
  description: "Organize your work with ease",
  icons: {
    icon: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>
       <AppProviders>
        {children}
       </AppProviders>
      </body>
    </html>
  );
}
