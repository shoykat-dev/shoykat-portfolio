import type { Metadata } from "next";
import { ContactPanel } from "@/components/contact-panel";
import { SectionHeading } from "@/components/sections";
import { getProfile } from "@/lib/data";

export const metadata: Metadata = {
  title: "Contact",
  alternates: { canonical: "/contact" },
  openGraph: { type: "website", url: "/contact", title: "Contact | Shoykat Hossain Sabbir" },
  description: "Send a message to Shoykat Hossain Sabbir. Messages are saved to the site inbox.",
};

export default async function ContactPage() {
  const profile = await getProfile();
  return (
    <section className="section-shell py-14 sm:py-20" aria-labelledby="contact-heading">
      <SectionHeading
        id="contact-heading"
        level={1}
        eyebrow="Contact" title="Let’s talk about your project"
        description="Use the form, copy my email, or call directly. Messages are saved to the admin inbox."
      />
      <ContactPanel profile={profile} />
    </section>
  );
}
