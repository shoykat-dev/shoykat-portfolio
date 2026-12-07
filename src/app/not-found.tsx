import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-20 text-center sm:px-6">
      <p className="text-sm font-bold uppercase tracking-widest text-[var(--accent)]">404</p>
      <h1 className="mt-2 text-3xl font-extrabold">Page not found</h1>
      <p className="mt-3 text-[var(--muted-foreground)]">
        The page you are looking for does not exist or has been moved.
      </p>
      <div className="mt-6">
        <ButtonLink href="/">Go to home page</ButtonLink>
      </div>
    </div>
  );
}
