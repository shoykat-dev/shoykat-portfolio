"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Send } from "lucide-react";
import { startTransition, useActionState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { submitContactAction, type ActionState } from "@/lib/actions";
import { Button } from "./ui/button";
import { Input, Label, Textarea } from "./ui/input";

// Lengths mirror the messages table constraints in the schema migration.
const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(120, "Name is too long."),
  email: z.string().trim().email("Please enter a valid email address.").max(254, "Email is too long."),
  subject: z.string().trim().max(160, "Subject is too long.").optional(),
  message: z
    .string()
    .trim()
    .min(10, "Please write a little more (10+ characters).")
    .max(5000, "Message is too long (5000 characters maximum)."),
});

type FormValues = z.infer<typeof schema>;
const initialState: ActionState = { ok: false, message: "" };

export function ContactForm() {
  const [state, formAction, pending] = useActionState(submitContactAction, initialState);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (state.ok) reset();
  }, [reset, state.ok]);

  const onSubmit = handleSubmit((values) => {
    const formData = new FormData();
    formData.set("name", values.name);
    formData.set("email", values.email);
    formData.set("subject", values.subject ?? "");
    formData.set("message", values.message);
    startTransition(() => formAction(formData));
  });

  return (
    <form
      onSubmit={onSubmit}
      className="editorial-card grid gap-5 rounded-[1.6rem] p-5 sm:grid-cols-2 sm:p-7"
      noValidate
    >
      <div className="sm:col-span-2"><h3 className="font-display text-2xl font-bold">Send a message</h3><p className="mt-1 text-sm text-[var(--muted-foreground)]">Messages are saved securely to the site inbox.</p></div>
      <div>
        <Label htmlFor="contact-name">Your name</Label>
        <Input id="contact-name" autoComplete="name" placeholder="Your name" {...register("name")} />
        {errors.name && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.name.message}</p>}
      </div>
      <div>
        <Label htmlFor="contact-email">Email</Label>
        <Input id="contact-email" type="email" autoComplete="email" placeholder="you@example.com" {...register("email")} />
        {errors.email && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.email.message}</p>}
      </div>
      <div className="sm:col-span-2">
        <Label htmlFor="contact-subject">Subject (optional)</Label>
        <Input id="contact-subject" placeholder="Project enquiry" {...register("subject")} />
      </div>
      <div className="sm:col-span-2">
        <Label htmlFor="contact-message">Message</Label>
        <Textarea id="contact-message" rows={5} placeholder="Tell me about your project…" {...register("message")} />
        {errors.message && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.message.message}</p>}
      </div>
      <div className="sm:col-span-2">
        <Button type="submit" disabled={pending} className="w-full sm:w-auto">
          <Send className="h-4 w-4" aria-hidden /> {pending ? "Sending…" : "Send message"}
        </Button>
        {state.message && (
          <p
            role="status"
            className={`mt-3 rounded-lg px-3 py-2 text-sm ${
              state.ok
                ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200"
                : "bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-200"
            }`}
          >
            {state.message}
          </p>
        )}
      </div>
    </form>
  );
}
