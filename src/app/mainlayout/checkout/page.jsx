import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  ArrowRight,
  Banknote,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  Loader2,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import Container from "@/components/shared/Container";
import EmptyState from "@/components/shared/EmptyState";
import FormField from "@/components/shared/FormField";
import OrderSummary from "@/components/shared/OrderSummary";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useForm } from "@/hooks/useForm";
import { usePageTitle } from "@/hooks/usePageTitle";
import { calcCartTotals } from "@/lib/cart";
import { formatCurrency, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { selectProfile } from "@/redux/slices/authSlice";
import { clearCart, selectCartItems } from "@/redux/slices/cartSlice";
import { placeOrder } from "@/redux/slices/ordersSlice";

function validate(values) {
  const errors = {};

  if (!values.email.trim()) {
    errors.email = "Email is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  if (!values.firstName.trim()) errors.firstName = "First name is required.";
  if (!values.lastName.trim()) errors.lastName = "Last name is required.";

  if (!values.phone.trim()) {
    errors.phone = "Phone number is required.";
  } else if (values.phone.replace(/\D/g, "").length < 7) {
    errors.phone = "Enter a valid phone number.";
  }

  if (!values.address.trim()) errors.address = "Address is required.";
  if (!values.city.trim()) errors.city = "City is required.";
  if (!values.state.trim()) errors.state = "State or province is required.";

  if (!values.zip.trim()) {
    errors.zip = "ZIP or postal code is required.";
  } else if (!/^[A-Za-z0-9][A-Za-z0-9 -]{2,9}$/.test(values.zip.trim())) {
    errors.zip = "Enter a valid ZIP or postal code.";
  }

  if (!values.country.trim()) errors.country = "Country is required.";

  if (values.paymentMethod === "card") {
    const digits = values.cardNumber.replace(/\s/g, "");

    if (!/^\d{16}$/.test(digits)) {
      errors.cardNumber = "Enter a 16-digit card number.";
    }
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(values.cardExpiry.trim())) {
      errors.cardExpiry = "Use MM/YY.";
    }
    if (!/^\d{3,4}$/.test(values.cardCvc.trim())) {
      errors.cardCvc = "Enter 3 or 4 digits.";
    }
    if (!values.cardName.trim()) {
      errors.cardName = "Name on card is required.";
    }
  }

  return errors;
}

export default function CheckoutPage() {
  const dispatch = useDispatch();
  const items = useSelector(selectCartItems);
  const profile = useSelector(selectProfile);
  const [placedOrder, setPlacedOrder] = useState(null);

  usePageTitle(placedOrder ? "Order confirmed" : "Checkout");

  const isGuest = !profile || profile.role === "Guest";

  const form = useForm(
    {
      email: isGuest ? "" : profile.email,
      firstName: isGuest ? "" : profile.firstName,
      lastName: isGuest ? "" : profile.lastName,
      phone: isGuest ? "" : profile.phone,
      address: isGuest ? "" : profile.address,
      city: isGuest ? "" : profile.city,
      state: isGuest ? "" : profile.state,
      zip: isGuest ? "" : profile.zip,
      country: profile?.country || "United States",
      shippingMethod: "standard",
      paymentMethod: "card",
      cardName: "",
      cardNumber: "",
      cardExpiry: "",
      cardCvc: "",
    },
    validate,
  );

  const { values, errors, handleChange, setValue, validateForm } = form;

  const totals = useMemo(
    () => calcCartTotals(items, values.shippingMethod),
    [items, values.shippingMethod],
  );

  const standardShipping = calcCartTotals(items, "standard").shipping;
  const expressShipping = calcCartTotals(items, "express").shipping;

  async function handleSubmit(event) {
    event.preventDefault();
    if (form.submitting) return;

    if (!validateForm()) {
      toast.error("Please check the highlighted fields.", {
        description: "A few details are missing or need correcting.",
      });
      return;
    }

    form.setSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 650));

    const estimatedDelivery = new Date();
    estimatedDelivery.setDate(
      estimatedDelivery.getDate() +
        (values.shippingMethod === "express" ? 2 : 5),
    );

    const order = {
      id: `HP-${String(Date.now()).slice(-6)}`,
      customer: {
        name: `${values.firstName} ${values.lastName}`.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
      },
      items,
      totals,
      shippingAddress: {
        address: values.address.trim(),
        city: values.city.trim(),
        state: values.state.trim(),
        zip: values.zip.trim(),
        country: values.country.trim(),
      },
      shippingMethod: values.shippingMethod,
      paymentMethod:
        values.paymentMethod === "card"
          ? "Card (demo)"
          : "Cash on delivery",
      estimatedDelivery: estimatedDelivery.toISOString(),
    };

    dispatch(placeOrder(order));
    dispatch(clearCart());
    setPlacedOrder(order);
    form.setSubmitting(false);

    toast.success("Order confirmed", {
      description: `Order ${order.id} has been placed.`,
    });
  }

  if (placedOrder) {
    return (
      <Container className="py-14">
        <div className="mx-auto max-w-3xl space-y-6">
          <div className="rounded-3xl border bg-card p-8 text-center sm:p-10">
            <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
              <CheckCircle2 className="size-7" />
            </div>
            <h1 className="mt-5 text-3xl font-semibold tracking-tight">
              Thank you, {placedOrder.customer.name.split(" ")[0]}.
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Your order is confirmed and we've sent the details to{" "}
              <span className="font-medium text-foreground">
                {placedOrder.customer.email}
              </span>
              .
            </p>
            <div className="mt-5 inline-flex flex-wrap items-center justify-center gap-x-4 gap-y-1 rounded-xl bg-muted/50 px-4 py-2 text-sm">
              <span>
                Order{" "}
                <span className="font-semibold">{placedOrder.id}</span>
              </span>
              <span className="text-muted-foreground">·</span>
              <span className="text-muted-foreground">
                {placedOrder.totals.count}{" "}
                {placedOrder.totals.count === 1 ? "item" : "items"}
              </span>
            </div>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <Button render={<Link to="/dashboard/orders" />}>
                View orders
                <ArrowRight />
              </Button>
              <Button render={<Link to="/products" />} variant="outline">
                Continue shopping
              </Button>
            </div>
          </div>

          <OrderSummary
            items={placedOrder.items}
            totals={placedOrder.totals}
            title="Order details"
          />

          <div className="grid gap-5 rounded-2xl border bg-card p-6 text-sm sm:grid-cols-2">
            <div>
              <p className="flex items-center gap-2 font-medium">
                <MapPin className="size-4 text-primary" />
                Shipping to
              </p>
              <p className="mt-2 leading-relaxed text-muted-foreground">
                {placedOrder.customer.name}
                <br />
                {placedOrder.shippingAddress.address}
                <br />
                {placedOrder.shippingAddress.city},{" "}
                {placedOrder.shippingAddress.state}{" "}
                {placedOrder.shippingAddress.zip}
                <br />
                {placedOrder.shippingAddress.country}
              </p>
            </div>
            <div className="space-y-4">
              <div>
                <p className="flex items-center gap-2 font-medium">
                  <Truck className="size-4 text-primary" />
                  Shipping method
                </p>
                <p className="mt-1 text-muted-foreground">
                  {placedOrder.shippingMethod === "express"
                    ? "Express · 1–2 business days"
                    : "Standard · 3–5 business days"}
                </p>
              </div>
              <div>
                <p className="flex items-center gap-2 font-medium">
                  <CalendarDays className="size-4 text-primary" />
                  Estimated delivery
                </p>
                <p className="mt-1 text-muted-foreground">
                  {formatDate(placedOrder.estimatedDelivery)}
                </p>
              </div>
              <div>
                <p className="flex items-center gap-2 font-medium">
                  <CreditCard className="size-4 text-primary" />
                  Payment
                </p>
                <p className="mt-1 text-muted-foreground">
                  {placedOrder.paymentMethod}
                </p>
              </div>
            </div>
          </div>
        </div>
      </Container>
    );
  }

  if (items.length === 0) {
    return (
      <Container className="py-16">
        <div className="mx-auto max-w-2xl">
          <EmptyState
            icon={<ShoppingBag />}
            title="Your cart is empty"
            description="Add a few items to your cart before heading to checkout."
            action={
              <Button render={<Link to="/products" />} size="lg">
                Shop products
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
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
          Checkout
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">
          Shipping & payment
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Review your details below. Your current total is{" "}
          <span className="font-medium text-foreground">
            {formatCurrency(totals.total)}
          </span>
          .
        </p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_400px]">
        <form
          id="checkout-form"
          onSubmit={handleSubmit}
          noValidate
          className="space-y-5"
        >
          <section className="rounded-2xl border bg-card p-5 sm:p-6">
            <div className="mb-5">
              <h2 className="text-lg font-semibold">Contact</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                We'll use this to send your receipt and tracking updates.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                id="checkout-email"
                label="Email"
                required
                error={errors.email}
                className="sm:col-span-2"
              >
                <Input
                  id="checkout-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={values.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  aria-invalid={Boolean(errors.email)}
                />
              </FormField>
              <FormField
                id="checkout-first-name"
                label="First name"
                required
                error={errors.firstName}
              >
                <Input
                  id="checkout-first-name"
                  name="firstName"
                  autoComplete="given-name"
                  value={values.firstName}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.firstName)}
                />
              </FormField>
              <FormField
                id="checkout-last-name"
                label="Last name"
                required
                error={errors.lastName}
              >
                <Input
                  id="checkout-last-name"
                  name="lastName"
                  autoComplete="family-name"
                  value={values.lastName}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.lastName)}
                />
              </FormField>
              <FormField
                id="checkout-phone"
                label="Phone"
                required
                error={errors.phone}
                className="sm:col-span-2"
              >
                <Input
                  id="checkout-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  value={values.phone}
                  onChange={handleChange}
                  placeholder="+1 (415) 555-0132"
                  aria-invalid={Boolean(errors.phone)}
                />
              </FormField>
            </div>
          </section>

          <section className="rounded-2xl border bg-card p-5 sm:p-6">
            <div className="mb-5">
              <h2 className="text-lg font-semibold">Shipping address</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Where should we deliver your order?
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                id="checkout-address"
                label="Street address"
                required
                error={errors.address}
                className="sm:col-span-2"
              >
                <Input
                  id="checkout-address"
                  name="address"
                  autoComplete="street-address"
                  value={values.address}
                  onChange={handleChange}
                  placeholder="218 Market Street"
                  aria-invalid={Boolean(errors.address)}
                />
              </FormField>
              <FormField
                id="checkout-city"
                label="City"
                required
                error={errors.city}
              >
                <Input
                  id="checkout-city"
                  name="city"
                  autoComplete="address-level2"
                  value={values.city}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.city)}
                />
              </FormField>
              <FormField
                id="checkout-state"
                label="State / province"
                required
                error={errors.state}
              >
                <Input
                  id="checkout-state"
                  name="state"
                  autoComplete="address-level1"
                  value={values.state}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.state)}
                />
              </FormField>
              <FormField
                id="checkout-zip"
                label="ZIP / postal code"
                required
                error={errors.zip}
              >
                <Input
                  id="checkout-zip"
                  name="zip"
                  autoComplete="postal-code"
                  value={values.zip}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.zip)}
                />
              </FormField>
              <FormField
                id="checkout-country"
                label="Country"
                required
                error={errors.country}
              >
                <Input
                  id="checkout-country"
                  name="country"
                  autoComplete="country-name"
                  value={values.country}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.country)}
                />
              </FormField>
            </div>
          </section>

          <section className="rounded-2xl border bg-card p-5 sm:p-6">
            <div className="mb-5">
              <h2 className="text-lg font-semibold">Shipping method</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Standard is free on orders over $50.
              </p>
            </div>

            <RadioGroup
              value={values.shippingMethod}
              onValueChange={(value) => setValue("shippingMethod", value)}
              className="grid gap-3 sm:grid-cols-2"
            >
              {[
                {
                  value: "standard",
                  label: "Standard",
                  detail: "3–5 business days",
                  price: standardShipping,
                },
                {
                  value: "express",
                  label: "Express",
                  detail: "1–2 business days",
                  price: expressShipping,
                },
              ].map((option) => (
                <label
                  key={option.value}
                  onClick={() => setValue("shippingMethod", option.value)}
                  className={cn(
                    "flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors",
                    values.shippingMethod === option.value
                      ? "border-primary bg-primary/5"
                      : "hover:bg-muted/50",
                  )}
                >
                  <RadioGroupItem value={option.value} className="mt-0.5" />
                  <span className="flex-1">
                    <span className="flex items-center justify-between gap-2 text-sm font-medium">
                      {option.label}
                      <span className="tabular-nums">
                        {option.price === 0
                          ? "Free"
                          : formatCurrency(option.price)}
                      </span>
                    </span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      {option.detail}
                    </span>
                  </span>
                </label>
              ))}
            </RadioGroup>
          </section>

          <section className="rounded-2xl border bg-card p-5 sm:p-6">
            <div className="mb-5">
              <h2 className="text-lg font-semibold">Payment</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                This is a demo checkout. No payment will be processed.
              </p>
            </div>

            <RadioGroup
              value={values.paymentMethod}
              onValueChange={(value) => setValue("paymentMethod", value)}
              className="grid gap-3 sm:grid-cols-2"
            >
              {[
                {
                  value: "card",
                  label: "Credit or debit card",
                  icon: CreditCard,
                },
                {
                  value: "cod",
                  label: "Cash on delivery",
                  icon: Banknote,
                },
              ].map((option) => (
                <label
                  key={option.value}
                  onClick={() => setValue("paymentMethod", option.value)}
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition-colors",
                    values.paymentMethod === option.value
                      ? "border-primary bg-primary/5"
                      : "hover:bg-muted/50",
                  )}
                >
                  <RadioGroupItem value={option.value} />
                  <option.icon className="size-4 text-muted-foreground" />
                  <span className="text-sm font-medium">{option.label}</span>
                </label>
              ))}
            </RadioGroup>

            {values.paymentMethod === "card" ? (
              <div className="mt-5 grid gap-4 rounded-xl border bg-muted/20 p-4 sm:grid-cols-2">
                <FormField
                  id="checkout-card-name"
                  label="Name on card"
                  error={errors.cardName}
                  className="sm:col-span-2"
                >
                  <Input
                    id="checkout-card-name"
                    name="cardName"
                    autoComplete="cc-name"
                    value={values.cardName}
                    onChange={handleChange}
                    placeholder="Alex Morgan"
                    aria-invalid={Boolean(errors.cardName)}
                  />
                </FormField>
                <FormField
                  id="checkout-card-number"
                  label="Card number"
                  error={errors.cardNumber}
                  className="sm:col-span-2"
                >
                  <Input
                    id="checkout-card-number"
                    name="cardNumber"
                    inputMode="numeric"
                    autoComplete="cc-number"
                    value={values.cardNumber}
                    onChange={handleChange}
                    placeholder="4242 4242 4242 4242"
                    aria-invalid={Boolean(errors.cardNumber)}
                  />
                </FormField>
                <FormField
                  id="checkout-card-expiry"
                  label="Expiry"
                  error={errors.cardExpiry}
                  hint="MM/YY"
                >
                  <Input
                    id="checkout-card-expiry"
                    name="cardExpiry"
                    inputMode="numeric"
                    autoComplete="cc-exp"
                    value={values.cardExpiry}
                    onChange={handleChange}
                    placeholder="12/28"
                    aria-invalid={Boolean(errors.cardExpiry)}
                  />
                </FormField>
                <FormField
                  id="checkout-card-cvc"
                  label="CVC"
                  error={errors.cardCvc}
                >
                  <Input
                    id="checkout-card-cvc"
                    name="cardCvc"
                    inputMode="numeric"
                    autoComplete="cc-csc"
                    value={values.cardCvc}
                    onChange={handleChange}
                    placeholder="123"
                    aria-invalid={Boolean(errors.cardCvc)}
                  />
                </FormField>
              </div>
            ) : null}

            <div className="mt-5 flex items-start gap-2 rounded-xl border border-amber-600/20 bg-amber-50 p-4 text-sm text-amber-900">
              <ShieldCheck className="mt-0.5 size-4 shrink-0" />
              <p>
                <span className="font-medium">Demo mode.</span> Use any 16-digit
                card number, a future MM/YY date and any 3-digit CVC to try the
                flow.
              </p>
            </div>
          </section>
        </form>

        <div className="lg:sticky lg:top-24 lg:self-start">
          <OrderSummary items={items} totals={totals}>
            <div className="space-y-2">
              <div className="flex items-center justify-between rounded-lg bg-muted/50 px-3 py-2 text-xs">
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <Truck className="size-3.5" />
                  {values.shippingMethod === "express"
                    ? "Express · 1–2 business days"
                    : "Standard · 3–5 business days"}
                </span>
                <span className="font-medium">
                  {totals.shipping === 0
                    ? "Free"
                    : formatCurrency(totals.shipping)}
                </span>
              </div>

              <Button
                type="submit"
                form="checkout-form"
                size="lg"
                className="h-11 w-full"
                disabled={form.submitting}
              >
                {form.submitting ? (
                  <>
                    <Loader2 className="animate-spin" />
                    Placing order…
                  </>
                ) : (
                  <>
                    Place order · {formatCurrency(totals.total)}
                    <ArrowRight />
                  </>
                )}
              </Button>
              <p className="flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
                <ShieldCheck className="size-3.5" />
                Secure, encrypted checkout
              </p>
            </div>
          </OrderSummary>
        </div>
      </div>
    </Container>
  );
}
