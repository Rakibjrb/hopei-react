import { Loader2 } from "lucide-react";

export default function PageLoader({ label = "Loading page…" }) {
  return (
    <div
      className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-sm text-muted-foreground"
      role="status"
      aria-live="polite"
    >
      <Loader2 className="size-5 animate-spin text-primary" />
      {label}
    </div>
  );
}
