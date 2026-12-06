import {
  FREE_SHIPPING_THRESHOLD,
  SHIPPING_RATES,
  TAX_RATE,
} from "./constants";

export function roundCurrency(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

export function calcCartTotals(items = [], shippingMethod = "standard") {
  const count = items.reduce((total, item) => total + item.quantity, 0);
  const subtotal = roundCurrency(
    items.reduce((total, item) => total + item.price * item.quantity, 0),
  );

  let shipping = 0;
  if (shippingMethod === "express") {
    shipping = SHIPPING_RATES.express;
  } else if (subtotal > 0 && subtotal < FREE_SHIPPING_THRESHOLD) {
    shipping = SHIPPING_RATES.standard;
  }

  const tax = roundCurrency(subtotal * TAX_RATE);
  const total = roundCurrency(subtotal + shipping + tax);

  return {
    count,
    subtotal,
    shipping,
    tax,
    total,
    freeShippingRemaining: roundCurrency(
      Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal),
    ),
    freeShippingEligible: subtotal >= FREE_SHIPPING_THRESHOLD,
  };
}
