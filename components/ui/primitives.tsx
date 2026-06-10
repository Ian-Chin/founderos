"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export function GlassCard({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "relative rounded-2xl border border-line-subtle bg-bg-surface/60 backdrop-blur-xl",
        "shadow-[0_1px_0_0_rgba(255,255,255,0.04)_inset,0_24px_60px_-30px_rgba(0,0,0,0.6)]",
        "transition-colors hover:border-line",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function SectionTitle({
  eyebrow,
  title,
  action,
  className,
}: {
  eyebrow?: string;
  title: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-4 flex items-end justify-between gap-4", className)}>
      <div>
        {eyebrow && (
          <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-tertiary">
            {eyebrow}
          </div>
        )}
        <h2 className="mt-1 text-lg font-medium tracking-tight text-ink-primary">
          {title}
        </h2>
      </div>
      {action}
    </div>
  );
}

export const Button = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: "primary" | "ghost" | "outline" | "danger";
    size?: "sm" | "md";
  }
>(({ className, variant = "outline", size = "md", ...props }, ref) => {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-150 disabled:opacity-50 disabled:pointer-events-none focus:outline-none focus:ring-1 focus:ring-accent/40";
  const sizes = {
    sm: "h-8 px-3 text-xs",
    md: "h-10 px-4 text-sm",
  };
  const variants = {
    primary:
      "bg-gradient-to-b from-accent to-accent-glow text-white shadow-[0_8px_24px_-12px_rgba(139,92,246,0.6)] hover:brightness-110",
    outline:
      "border border-line bg-bg-elevated text-ink-primary hover:bg-bg-hover hover:border-ink-muted",
    ghost: "text-ink-secondary hover:text-ink-primary hover:bg-bg-hover",
    danger:
      "border border-danger/40 bg-danger/10 text-danger hover:bg-danger/20",
  };
  return (
    <button
      ref={ref}
      className={cn(base, sizes[size], variants[variant], className)}
      {...props}
    />
  );
});
Button.displayName = "Button";

export function Input({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "w-full rounded-lg border border-line bg-bg-elevated px-3 py-2 text-sm",
        "text-ink-primary placeholder:text-ink-muted",
        "focus:outline-none focus:border-accent/60 focus:ring-1 focus:ring-accent/30",
        "transition-colors",
        className
      )}
      {...props}
    />
  );
}

export function Textarea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "w-full rounded-lg border border-line bg-bg-elevated px-3 py-2 text-sm",
        "text-ink-primary placeholder:text-ink-muted",
        "focus:outline-none focus:border-accent/60 focus:ring-1 focus:ring-accent/30 resize-none",
        className
      )}
      {...props}
    />
  );
}

export function Select({
  className,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "w-full rounded-lg border border-line bg-bg-elevated px-3 py-2 text-sm text-ink-primary",
        "focus:outline-none focus:border-accent/60 focus:ring-1 focus:ring-accent/30",
        className
      )}
      {...props}
    />
  );
}

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: "neutral" | "success" | "warn" | "danger" | "accent";
  className?: string;
}) {
  const tones = {
    neutral: "border-line bg-bg-elevated text-ink-secondary",
    success: "border-success/30 bg-success/10 text-success",
    warn: "border-warn/30 bg-warn/10 text-warn",
    danger: "border-danger/30 bg-danger/10 text-danger",
    accent: "border-accent/30 bg-accent/10 text-accent",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider",
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={cn(
        "group inline-flex items-center gap-3 text-left text-sm transition",
        label ? "w-full" : ""
      )}
    >
      <span
        className={cn(
          "relative inline-block h-5 w-9 rounded-full border transition",
          checked
            ? "border-accent/50 bg-accent/30"
            : "border-line bg-bg-elevated"
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 h-4 w-4 rounded-full bg-ink-primary transition-all",
            checked ? "left-[18px] bg-accent" : "left-0.5 bg-ink-muted"
          )}
        />
      </span>
      {label && (
        <span className="text-ink-secondary group-hover:text-ink-primary">
          {label}
        </span>
      )}
    </button>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-shimmer rounded-md bg-[linear-gradient(90deg,#13131A_0%,#1A1A22_50%,#13131A_100%)] bg-[length:200%_100%]",
        className
      )}
    />
  );
}

export function EmptyState({
  icon,
  title,
  hint,
  action,
}: {
  icon?: React.ReactNode;
  title: string;
  hint?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-line-subtle px-6 py-12 text-center">
      {icon && <div className="text-ink-muted">{icon}</div>}
      <div>
        <div className="text-sm font-medium text-ink-primary">{title}</div>
        {hint && (
          <div className="mt-1 text-xs text-ink-tertiary">{hint}</div>
        )}
      </div>
      {action}
    </div>
  );
}
