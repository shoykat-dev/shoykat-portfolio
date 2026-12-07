"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Send } from "lucide-react";
import { useActionState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { submitContactAction, type ActionState } from "@/lib/actions";
import { Button } from "./ui/button";
import { Input, Label, Textarea } from "./ui/input";

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name."),
  email: z.string().trim().email("Please enter a valid email address."),
  subject: z.string().trim().max(160).optional(),
  message: z.string().trim().min(10, "Please write a little more (10+ characters)."),
});

type FormValues = z.infer<typeof schema>;
const initialState: ActionState = { ok: false, message: "" };

export function ContactForm() {
  const [state, formAction, pending] = useActionState(submitContactAction, initialState);
  const formRef = useRef<HTMLFormElement>(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state.ok]);

  return (
    <form
      ref={formRef}
      action={formAction}
      onSubmit={(event) => {
        // Client-side validation first; valid submissions continue to the
        // server action which validates again and saves to the database.
        void handleSubmit(() => undefined)(event);
        if (Object.keys(errors).length > 0) event.preventDefault();
      }}
      className="grid gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:grid-cols-2 sm:p-6"
      noValidate
    >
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
