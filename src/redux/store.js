import { configureStore } from "@reduxjs/toolkit";
import { STORAGE_KEYS } from "../lib/constants";
import { writeStorage } from "../lib/storage";
import authReducer from "./slices/authSlice";
import cartReducer from "./slices/cartSlice";
import ordersReducer from "./slices/ordersSlice";
import productsReducer from "./slices/productsSlice";

const store = configureStore({
  reducer: {
    products: productsReducer,
    cart: cartReducer,
    orders: ordersReducer,
    auth: authReducer,
  },
});

let previousState = store.getState();

store.subscribe(() => {
  const state = store.getState();

  if (state.cart.items !== previousState.cart.items) {
    writeStorage(STORAGE_KEYS.cart, state.cart.items);
  }

  if (state.orders.orders !== previousState.orders.orders) {
    writeStorage(STORAGE_KEYS.orders, state.orders.orders);
  }

  if (state.auth.user !== previousState.auth.user) {
    writeStorage(STORAGE_KEYS.auth, state.auth.user);
  }

  if (state.auth.profile !== previousState.auth.profile) {
    writeStorage(STORAGE_KEYS.profile, state.auth.profile);
  }

  previousState = state;
});

export default store;
