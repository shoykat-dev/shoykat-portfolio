import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";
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
    <section className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6" aria-labelledby="contact-heading">
      <SectionHeading
        id="contact-heading"
        level={1}
        title="Contact"
        description={`Send a message below, or email me directly at ${profile.email}. Messages are saved to the site inbox.`}
      />
      <ContactForm />
    </section>
  );
}
