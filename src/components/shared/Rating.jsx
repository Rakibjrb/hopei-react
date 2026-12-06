import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Rating({ rate = 0, count, size = "md", showValue = true }) {
  const rounded = Math.round(Number(rate) || 0);
  const starSize = size === "sm" ? "size-3.5" : "size-4";

  return (
    <div className="flex items-center gap-1.5" aria-label={`${rate} out of 5 stars`}>
      <span className="sr-only">{rate} out of 5 stars</span>
      <span className="flex items-center gap-0.5" aria-hidden="true">
        {Array.from({ length: 5 }, (_, index) => (
          <Star
            key={index}
            className={cn(
              starSize,
              index < rounded
                ? "fill-amber-400 text-amber-400"
                : "fill-transparent text-muted-foreground/40",
            )}
          />
        ))}
      </span>
      {showValue ? (
        <span className="text-xs font-medium text-muted-foreground">
          {Number(rate).toFixed(1)}
          {count != null ? ` (${count})` : ""}
        </span>
      ) : null}
    </div>
  );
}
