import { createSelector, createSlice } from "@reduxjs/toolkit";
import { calcCartTotals } from "../../lib/cart";
import { STORAGE_KEYS } from "../../lib/constants";
import { readStorage } from "../../lib/storage";

const MAX_QUANTITY = 99;

function clampQuantity(quantity) {
  return Math.min(MAX_QUANTITY, Math.max(1, Number(quantity) || 1));
}

function toCartItem(product, quantity) {
  return {
    id: product.id,
    title: product.title,
    price: product.price,
    image: product.image,
    category: product.category,
    quantity: clampQuantity(quantity),
  };
}

const initialState = {
  items: readStorage(STORAGE_KEYS.cart, []),
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart(state, action) {
      const { product, quantity = 1 } = action.payload ?? {};
      if (!product) return;

      const existing = state.items.find((item) => item.id === product.id);
      if (existing) {
        existing.quantity = clampQuantity(existing.quantity + quantity);
      } else {
        state.items.push(toCartItem(product, quantity));
      }
    },
    removeFromCart(state, action) {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },
    incrementQuantity(state, action) {
      const item = state.items.find((entry) => entry.id === action.payload);
      if (item) item.quantity = clampQuantity(item.quantity + 1);
    },
    decrementQuantity(state, action) {
      const item = state.items.find((entry) => entry.id === action.payload);
      if (item) item.quantity = clampQuantity(item.quantity - 1);
    },
    setQuantity(state, action) {
      const { id, quantity } = action.payload ?? {};
      const item = state.items.find((entry) => entry.id === id);
      if (item) item.quantity = clampQuantity(quantity);
    },
    clearCart(state) {
      state.items = [];
    },
  },
});

export const {
  addToCart,
  removeFromCart,
  incrementQuantity,
  decrementQuantity,
  setQuantity,
  clearCart,
} = cartSlice.actions;

export const selectCartItems = (state) => state.cart.items;

export const selectCartCount = (state) =>
  state.cart.items.reduce((total, item) => total + item.quantity, 0);

export const selectCartSubtotal = (state) =>
  state.cart.items.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

export const selectCartIsEmpty = (state) => state.cart.items.length === 0;

export const selectCartTotals = createSelector([selectCartItems], (items) =>
  calcCartTotals(items),
);

export default cartSlice.reducer;
