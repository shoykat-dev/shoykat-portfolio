import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { AuthHashRedirect } from "@/components/auth-hash-redirect";
import { BackToTop } from "@/components/back-to-top";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { ThemeProvider } from "@/components/theme-provider";
import { ViewTracker } from "@/components/view-tracker";
import { getProfile } from "@/lib/data";
import { siteUrl } from "@/lib/supabase/config";
import "./globals.css";

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f5ef" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1020" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  alternates: { canonical: "/" },
  title: {
    default: "Shoykat Hossain Sabbir — WordPress Developer",
    template: "%s | Shoykat Hossain Sabbir",
  },
  description:
    "Portfolio of Shoykat Hossain Sabbir, a WordPress developer in Mirpur, Dhaka building fast business websites, WooCommerce stores and modern web applications.",
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Shoykat Hossain Sabbir",
    locale: "en_US",
    title: "Shoykat Hossain Sabbir — WordPress Developer",
    description:
      "WordPress, WooCommerce and Elementor development from Mirpur, Dhaka — projects, blog, skills and contact.",
    images: [{ url: "/profile.jpg", width: 600, height: 600, alt: "Shoykat Hossain Sabbir" }],
  },
  twitter: {
    card: "summary",
    title: "Shoykat Hossain Sabbir — WordPress Developer",
    description:
      "WordPress, WooCommerce and Elementor development from Mirpur, Dhaka — projects, blog, skills and contact.",
    images: ["/profile.jpg"],
  },
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const profile = await getProfile();
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-[var(--accent)] focus:px-4 focus:py-2 focus:font-semibold focus:text-[var(--accent-foreground)]"
          >
            Skip to main content
          </a>
          <AuthHashRedirect />
          <Header name={profile.name} />
          <main id="main-content" tabIndex={-1} className="min-h-[70vh] outline-none">
            {children}
          </main>
          <Footer profile={profile} />
          <BackToTop />
          <ViewTracker />
        </ThemeProvider>
      </body>
    </html>
  );
}
