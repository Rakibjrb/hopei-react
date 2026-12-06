import { cn } from "@/lib/utils";

export default function AuthFormShell({
  eyebrow,
  title,
  description,
  children,
  footer,
  className,
}) {
  return (
    <div className={cn("w-full max-w-md", className)}>
      <div className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
        {eyebrow ? (
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        ) : null}
        <div className="mt-6">{children}</div>
      </div>
      {footer ? (
        <div className="mt-5 text-center text-sm text-muted-foreground">
          {footer}
        </div>
      ) : null}
    </div>
  );
}
