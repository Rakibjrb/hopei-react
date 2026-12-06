export const SITE = {
  name: "Hopei",
  tagline: "Modern essentials for everyday living",
  description:
    "Thoughtfully selected apparel, accessories and tech for the way you live.",
  email: "hello@hopei.shop",
  phone: "+1 (415) 555-0132",
  address: "218 Market Street, San Francisco, CA 94105",
};

export const FREE_SHIPPING_THRESHOLD = 50;
export const SHIPPING_RATES = {
  standard: 5.99,
  express: 9.99,
};
export const TAX_RATE = 0.08;

export const ORDER_STATUSES = [
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

export const CATEGORY_NAMES = [
  "men's clothing",
  "women's clothing",
  "jewelery",
  "electronics",
];

export const SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
  { value: "name", label: "Name: A to Z" },
];

export const DEMO_CREDENTIALS = {
  email: "demo@hopei.com",
  password: "demo1234",
};

export const STORAGE_KEYS = {
  cart: "hopei.cart",
  orders: "hopei.orders",
  auth: "hopei.auth",
  profile: "hopei.profile",
  accounts: "hopei.accounts",
  preferences: "hopei.preferences",
};
