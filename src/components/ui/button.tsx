import { cva, type VariantProps } from "class-variance-authority";
import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode, Ref } from "react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2 text-sm font-semibold shadow-sm transition hover:-translate-y-0.5 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-[var(--accent)] text-[var(--accent-foreground)] hover:bg-[var(--accent-strong)]",
        outline: "border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] hover:border-[var(--amber)] hover:bg-[var(--amber-soft)]",
        ghost: "text-[var(--foreground)] hover:bg-[var(--muted)]",
        danger: "bg-red-700 text-white hover:bg-red-800 dark:bg-red-600 dark:hover:bg-red-500",
      },
      size: { default: "h-10", sm: "h-8 px-3 text-xs", lg: "h-11 px-6" },
    },
    defaultVariants: { variant: "primary", size: "default" },
  },
);

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> { ref?: Ref<HTMLButtonElement>; }

export function Button({ className, variant, size, ...props }: ButtonProps) {
  return <button className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}

export function ButtonLink({
  href,
  children,
  className,
  variant,
  size,
  external,
  download,
}: {
  href: string;
  children: ReactNode;
  className?: string;
  external?: boolean;
  download?: boolean;
} & VariantProps<typeof buttonVariants>) {
  const classes = cn(buttonVariants({ variant, size }), className);
  if (external || download) {
    return (
      <a href={href} className={classes} download={download || undefined}
        target={external ? "_blank" : undefined} rel={external ? "noreferrer" : undefined}>
        {children}
      </a>
    );
  }
  return <Link href={href} className={classes}>{children}</Link>;
}
