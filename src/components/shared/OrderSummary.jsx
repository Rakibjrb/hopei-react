import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/format";
import { handleImageError } from "@/lib/images";

export default function OrderSummary({
  items = [],
  totals,
  title = "Order summary",
  showItems = true,
  children,
  className,
}) {
  return (
    <Card className={cn("gap-0 overflow-hidden py-0", className)}>
      <CardHeader className="border-b bg-muted/40 py-4">
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5 py-5">
        {showItems && items.length > 0 ? (
          <ul className="max-h-80 space-y-3 overflow-y-auto pr-1">
            {items.map((item) => (
              <li key={item.id} className="flex items-center gap-3">
                <div className="size-14 shrink-0 overflow-hidden rounded-lg bg-white p-1.5 ring-1 ring-foreground/10">
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    onError={handleImageError}
                    className="size-full object-contain"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-1 text-sm font-medium">
                    {item.title.trim()}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {item.quantity} × {formatCurrency(item.price)}
                  </p>
                </div>
                <span className="text-sm font-medium tabular-nums">
                  {formatCurrency(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
        ) : null}

        <dl className="space-y-2 text-sm">
          <div className="flex items-center justify-between">
            <dt className="text-muted-foreground">Subtotal</dt>
            <dd className="font-medium tabular-nums">
              {formatCurrency(totals.subtotal)}
            </dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-muted-foreground">Shipping</dt>
            <dd className="font-medium tabular-nums">
              {totals.shipping === 0 ? "Free" : formatCurrency(totals.shipping)}
            </dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-muted-foreground">Estimated tax</dt>
            <dd className="font-medium tabular-nums">
              {formatCurrency(totals.tax)}
            </dd>
          </div>
          <Separator className="my-3" />
          <div className="flex items-center justify-between text-base">
            <dt className="font-semibold">Total</dt>
            <dd className="font-semibold tabular-nums">
              {formatCurrency(totals.total)}
            </dd>
          </div>
        </dl>

        {children}
      </CardContent>
    </Card>
  );
}
