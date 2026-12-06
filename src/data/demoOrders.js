import { calcCartTotals } from "../lib/cart";

const PRODUCTS = {
  backpack: {
    productId: 1,
    title: "Fjallraven - Foldsack No. 1 Backpack",
    price: 109.95,
    image:
      "https://fakestoreapi.com/img/81fPKd-2AYL._AC_SL1500_t.png",
  },
  tshirt: {
    productId: 2,
    title: "Mens Casual Premium Slim Fit T-Shirt",
    price: 22.3,
    image:
      "https://fakestoreapi.com/img/71-3HjGNDUL._AC_SY879._SX._UX._SY._UY_t.png",
  },
  jacket: {
    productId: 3,
    title: "Mens Cotton Jacket",
    price: 55.99,
    image: "https://fakestoreapi.com/img/71li-ujtlUL._AC_UX679_t.png",
  },
  bracelet: {
    productId: 5,
    title: "John Hardy Legends Naga Bracelet",
    price: 695,
    image:
      "https://fakestoreapi.com/img/71pWzhdJNwL._AC_UL640_QL65_ML3_t.png",
  },
  ring: {
    productId: 6,
    title: "Solid Gold Petite Micropave Ring",
    price: 168,
    image:
      "https://fakestoreapi.com/img/61sbMiUnoGL._AC_UL640_QL65_ML3_t.png",
  },
  earrings: {
    productId: 7,
    title: "White Gold Plated Princess Earrings",
    price: 9.99,
    image:
      "https://fakestoreapi.com/img/71YAIFU48IL._AC_UL640_QL65_ML3_t.png",
  },
};

function daysAgo(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(9 + (days % 8), (days * 13) % 60, 0, 0);
  return date.toISOString();
}

function createOrder({
  id,
  customer,
  items,
  status,
  days,
  shippingMethod = "standard",
  paymentMethod = "Visa ending 4242",
}) {
  const totals = calcCartTotals(items, shippingMethod);
  return {
    id,
    customer,
    items,
    totals,
    status,
    shippingMethod,
    paymentMethod,
    createdAt: daysAgo(days),
    shippingAddress: {
      address: "218 Market Street",
      city: "San Francisco",
      state: "CA",
      zip: "94105",
      country: "United States",
    },
  };
}

function item(product, quantity = 1) {
  return { ...product, quantity };
}

export const demoOrders = [
  createOrder({
    id: "HP-10482",
    days: 0.4,
    status: "Processing",
    customer: {
      name: "Maya Chen",
      email: "maya.chen@example.com",
    },
    items: [item(PRODUCTS.backpack), item(PRODUCTS.earrings, 2)],
  }),
  createOrder({
    id: "HP-10481",
    days: 1.2,
    status: "Shipped",
    customer: {
      name: "Daniel Ortiz",
      email: "daniel.ortiz@example.com",
    },
    items: [item(PRODUCTS.jacket)],
  }),
  createOrder({
    id: "HP-10480",
    days: 2.1,
    status: "Delivered",
    customer: {
      name: "Priya Nair",
      email: "priya.nair@example.com",
    },
    items: [item(PRODUCTS.bracelet)],
    shippingMethod: "express",
    paymentMethod: "Mastercard ending 8821",
  }),
  createOrder({
    id: "HP-10479",
    days: 3.4,
    status: "Delivered",
    customer: {
      name: "Lucas Weber",
      email: "lucas.weber@example.com",
    },
    items: [item(PRODUCTS.tshirt, 3), item(PRODUCTS.ring)],
  }),
  createOrder({
    id: "HP-10478",
    days: 4.6,
    status: "Processing",
    customer: {
      name: "Sofia Rossi",
      email: "sofia.rossi@example.com",
    },
    items: [item(PRODUCTS.ring), item(PRODUCTS.earrings)],
  }),
  createOrder({
    id: "HP-10477",
    days: 5.7,
    status: "Cancelled",
    customer: {
      name: "Noah Bennett",
      email: "noah.bennett@example.com",
    },
    items: [item(PRODUCTS.backpack)],
  }),
  createOrder({
    id: "HP-10476",
    days: 6.5,
    status: "Delivered",
    customer: {
      name: "Amara Okafor",
      email: "amara.okafor@example.com",
    },
    items: [item(PRODUCTS.jacket), item(PRODUCTS.tshirt, 2)],
    shippingMethod: "express",
    paymentMethod: "Visa ending 1093",
  }),
  createOrder({
    id: "HP-10475",
    days: 11.2,
    status: "Delivered",
    customer: {
      name: "Ethan Park",
      email: "ethan.park@example.com",
    },
    items: [item(PRODUCTS.earrings, 4)],
  }),
  createOrder({
    id: "HP-10474",
    days: 17.8,
    status: "Delivered",
    customer: {
      name: "Isabella Costa",
      email: "isabella.costa@example.com",
    },
    items: [item(PRODUCTS.bracelet), item(PRODUCTS.ring)],
    shippingMethod: "express",
    paymentMethod: "Amex ending 3007",
  }),
];
