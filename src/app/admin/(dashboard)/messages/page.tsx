import type { Metadata } from "next";
import { CheckCheck, Mail, MailOpen } from "lucide-react";
import { AdminPageTitle, DeleteButton, Notice } from "@/components/admin/shared";
import { Button } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/card";
import { deleteMessageAction, markMessageReadAction } from "@/lib/actions";
import { getMessages } from "@/lib/data";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Admin messages", robots: { index: false } };

export default async function AdminMessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string }>;
}) {
  const params = await searchParams;
  const messages = await getMessages();
  const unread = messages.filter((message) => !message.isRead).length;

  return (
    <>
      <AdminPageTitle title={`Message inbox${unread > 0 ? ` (${unread} unread)` : ""}`} />
      <Notice success={params.success} error={params.error} />
      {messages.length === 0 ? (
        <Card className="p-8 text-center text-sm text-[var(--muted-foreground)]">
          No messages yet. Contact-form submissions will appear here.
        </Card>
      ) : (
        <ul className="grid gap-3">
          {messages.map((message) => (
            <li key={message.id}>
              <Card className={`p-5 ${message.isRead ? "" : "border-[var(--accent)]"}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 font-bold">
                      {message.isRead ? (
                        <MailOpen className="h-4 w-4" aria-hidden />
                      ) : (
                        <Mail className="h-4 w-4 text-[var(--accent)]" aria-hidden />
                      )}
                      {message.subject || "(No subject)"}
                      {!message.isRead && <Badge>Unread</Badge>}
                    </p>
                    <p className="mt-1 break-all text-sm text-[var(--muted-foreground)]">
                      {message.name} ·{" "}
                      <a href={`mailto:${message.email}`} className="text-[var(--accent)] hover:underline">
                        {message.email}
                      </a>{" "}
                      · {formatDate(message.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {!message.isRead && (
                      <form action={markMessageReadAction}>
                        <input type="hidden" name="id" value={message.id} />
                        <Button type="submit" variant="outline" size="sm">
                          <CheckCheck className="h-3.5 w-3.5" aria-hidden /> Mark read
                        </Button>
                      </form>
                    )}
                    <DeleteButton action={deleteMessageAction} id={message.id} label="this message" />
                  </div>
                </div>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-[var(--muted-foreground)]">
                  {message.message}
                </p>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
