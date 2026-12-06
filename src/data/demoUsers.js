export const DEMO_ACCOUNT = {
  id: "u-demo",
  firstName: "Alex",
  lastName: "Morgan",
  email: "demo@hopei.com",
  password: "demo1234",
  phone: "+1 (415) 555-0132",
  address: "218 Market Street",
  city: "San Francisco",
  state: "CA",
  zip: "94105",
  country: "United States",
  role: "Store admin",
};

export const GUEST_PROFILE = {
  id: "u-guest",
  firstName: "Guest",
  lastName: "Shopper",
  email: "guest@hopei.shop",
  phone: "",
  address: "",
  city: "",
  state: "",
  zip: "",
  country: "United States",
  role: "Guest",
};

export function stripPassword({ password: _password, ...account }) {
  return account;
}
