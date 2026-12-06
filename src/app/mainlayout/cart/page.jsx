import { useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ArrowRight, ShoppingBag, Trash2, Truck } from "lucide-react";
import { toast } from "sonner";
import Container from "@/components/shared/Container";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import EmptyState from "@/components/shared/EmptyState";
import OrderSummary from "@/components/shared/OrderSummary";
import QuantitySelector from "@/components/shared/QuantitySelector";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { usePageTitle } from "@/hooks/usePageTitle";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/constants";
import { formatCurrency, titleCase } from "@/lib/format";
import { handleImageError } from "@/lib/images";
import {
  clearCart,
  removeFromCart,
  selectCartCount,
  selectCartItems,
  selectCartTotals,
  setQuantity,
} from "@/redux/slices/cartSlice";

export default function CartPage() {
  usePageTitle("Cart");

  const dispatch = useDispatch();
  const items = useSelector(selectCartItems);
  const count = useSelector(selectCartCount);
  const totals = useSelector(selectCartTotals);
  const [confirmClear, setConfirmClear] = useState(false);

  function handleRemove(item) {
    dispatch(removeFromCart(item.id));
    toast.success("Removed from cart", {
      description: item.title.trim(),
    });
  }

  function handleClear() {
    dispatch(clearCart());
    toast.success("Cart cleared", {
      description: "Your cart is ready for a fresh start.",
    });
  }

  if (items.length === 0) {
    return (
      <Container className="py-16">
        <div className="mx-auto max-w-2xl">
          <EmptyState
            icon={<ShoppingBag />}
            title="Your cart is empty"
            description="Nothing in here yet. Browse the collection and add a few essentials — they'll show up here."
            action={
              <Button render={<Link to="/products" />} size="lg">
                Start shopping
                <ArrowRight />
              </Button>
            }
          />
        </div>
      </Container>
    );
  }

  return (
    <Container className="py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
            Cart
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">
            Your cart
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {count} {count === 1 ? "item" : "items"} ready for checkout.
          </p>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-muted-foreground"
          onClick={() => setConfirmClear(true)}
        >
          <Trash2 />
          Clear cart
        </Button>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-4">
          {!totals.freeShippingEligible ? (
            <div className="rounded-2xl border bg-card p-4">
              <div className="flex items-center justify-between gap-3 text-sm">
                <p className="flex items-center gap-2 font-medium">
                  <Truck className="size-4 text-primary" />
                  Add {formatCurrency(totals.freeShippingRemaining)} for free
                  shipping
                </p>
                <span className="text-xs text-muted-foreground">
                  {formatCurrency(totals.subtotal)} /{" "}
                  {formatCurrency(FREE_SHIPPING_THRESHOLD)}
                </span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{
                    width: `${Math.min(
                      100,
                      (totals.subtotal / FREE_SHIPPING_THRESHOLD) * 100,
                    )}%`,
                  }}
                />
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 rounded-2xl border border-emerald-600/20 bg-emerald-50 p-4 text-sm text-emerald-800">
              <Truck className="size-4" />
              Nice — your order qualifies for free standard shipping.
            </div>
          )}

          <div className="divide-y overflow-hidden rounded-2xl border bg-card">
            {items.map((item) => (
              <div key={item.id} className="flex gap-4 p-4 sm:p-5">
                <Link
                  to={`/products/${item.id}`}
                  className="size-24 shrink-0 overflow-hidden rounded-xl bg-white p-2 ring-1 ring-foreground/10 sm:size-28"
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    onError={handleImageError}
                    className="size-full object-contain"
                  />
                </Link>

                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                        {titleCase(item.category)}
                      </p>
                      <Link
                        to={`/products/${item.id}`}
                        className="mt-0.5 line-clamp-2 text-sm font-medium transition-colors hover:text-primary"
                      >
                        {item.title.trim()}
                      </Link>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {formatCurrency(item.price)} each
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Remove ${item.title} from cart`}
                      className="shrink-0 text-muted-foreground hover:text-destructive"
                      onClick={() => handleRemove(item)}
                    >
                      <Trash2 />
                    </Button>
                  </div>

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
                    <QuantitySelector
                      value={item.quantity}
                      size="sm"
                      onChange={(quantity) =>
                        dispatch(setQuantity({ id: item.id, quantity }))
                      }
                    />
                    <p className="text-sm font-semibold tabular-nums">
                      {formatCurrency(item.price * item.quantity)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between text-sm">
            <Button render={<Link to="/products" />} variant="ghost" size="sm">
              <ArrowRight className="rotate-180" />
              Continue shopping
            </Button>
            <p className="text-muted-foreground">
              Subtotal{" "}
              <span className="font-semibold text-foreground tabular-nums">
                {formatCurrency(totals.subtotal)}
              </span>
            </p>
          </div>
        </div>

        <div className="lg:sticky lg:top-24 lg:self-start">
          <OrderSummary items={items} totals={totals}>
            <Separator />
            <div className="space-y-2 pt-1">
              <Button
                render={<Link to="/checkout" />}
                size="lg"
                className="h-11 w-full"
              >
                Proceed to checkout
                <ArrowRight />
              </Button>
              <p className="text-center text-xs text-muted-foreground">
                Shipping and tax are calculated at checkout.
              </p>
            </div>
          </OrderSummary>
        </div>
      </div>

      <ConfirmDialog
        open={confirmClear}
        onOpenChange={setConfirmClear}
        title="Clear your cart?"
        description="This removes every item from your cart. You can always add them back from the shop."
        confirmLabel="Clear cart"
        onConfirm={handleClear}
      />
    </Container>
  );
}
