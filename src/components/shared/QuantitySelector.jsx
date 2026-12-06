import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function QuantitySelector({
  value = 1,
  onChange,
  min = 1,
  max = 99,
  className,
  size = "default",
}) {
  function update(nextValue) {
    onChange?.(Math.min(max, Math.max(min, nextValue)));
  }

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-lg border border-input bg-background",
        className,
      )}
    >
      <Button
        type="button"
        variant="ghost"
        size={size === "sm" ? "icon-xs" : "icon-sm"}
        className="rounded-none rounded-l-lg"
        aria-label="Decrease quantity"
        disabled={value <= min}
        onClick={() => update(value - 1)}
      >
        <Minus />
      </Button>
      <span
        className="w-9 text-center text-sm font-medium tabular-nums"
        aria-live="polite"
      >
        {value}
      </span>
      <Button
        type="button"
        variant="ghost"
        size={size === "sm" ? "icon-xs" : "icon-sm"}
        className="rounded-none rounded-r-lg"
        aria-label="Increase quantity"
        disabled={value >= max}
        onClick={() => update(value + 1)}
      >
        <Plus />
      </Button>
    </div>
  );
}
