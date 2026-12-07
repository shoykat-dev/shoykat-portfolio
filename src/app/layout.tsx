import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { ThemeProvider } from "@/components/theme-provider";
import { ViewTracker } from "@/components/view-tracker";
import { getProfile } from "@/lib/data";
import { siteUrl } from "@/lib/supabase/config";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Shoykat Hossain Sabbir — WordPress Developer",
    template: "%s | Shoykat Hossain Sabbir",
  },
  description:
    "Portfolio of Shoykat Hossain Sabbir, a WordPress developer in Mirpur, Dhaka building fast business websites, WooCommerce stores and modern web applications.",
  openGraph: {
    type: "website",
    title: "Shoykat Hossain Sabbir — WordPress Developer",
    description:
      "WordPress, WooCommerce and Elementor development from Mirpur, Dhaka — projects, blog, skills and contact.",
  },
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const profile = await getProfile();
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <Header name={profile.name} />
          <main className="min-h-[70vh]">{children}</main>
          <Footer profile={profile} />
          <ViewTracker />
        </ThemeProvider>
      </body>
    </html>
  );
}
