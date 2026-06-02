import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/lib/context";
import { Nav } from "@/components/nav";

export const metadata: Metadata = {
  title: "Role Seeker — AI Job Search Agent",
  description:
    "Find roles, research companies, draft outreach, and prepare for interviews — all with AI.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50">
        <StoreProvider>
          <Nav />
          <main className="max-w-6xl mx-auto px-4 py-8">{children}</main>
        </StoreProvider>
      </body>
    </html>
  );
}
