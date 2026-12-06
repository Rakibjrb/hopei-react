import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/format";

export default function Price({ value = 0, className }) {
  return (
    <span className={cn("font-semibold tracking-tight tabular-nums", className)}>
      {formatCurrency(value)}
    </span>
  );
}
