import { createSelector, createSlice } from "@reduxjs/toolkit";
import { demoOrders } from "../../data/demoOrders";
import { STORAGE_KEYS } from "../../lib/constants";
import { readStorage } from "../../lib/storage";

const initialState = {
  orders: readStorage(STORAGE_KEYS.orders, demoOrders),
};

function createOrderId() {
  return `HP-${String(Date.now()).slice(-6)}`;
}

const ordersSlice = createSlice({
  name: "orders",
  initialState,
  reducers: {
    placeOrder(state, action) {
      const { customer, items, totals, shippingAddress, shippingMethod, paymentMethod } =
        action.payload;

      state.orders.unshift({
        id: action.payload.id ?? createOrderId(),
        customer,
        items,
        totals,
        shippingAddress,
        shippingMethod,
        paymentMethod,
        estimatedDelivery: action.payload.estimatedDelivery,
        status: "Processing",
        createdAt: new Date().toISOString(),
      });
    },
    updateOrderStatus(state, action) {
      const { id, status } = action.payload ?? {};
      const order = state.orders.find((entry) => entry.id === id);
      if (order) order.status = status;
    },
    resetDemoOrders(state) {
      state.orders = demoOrders;
    },
  },
});

export const { placeOrder, updateOrderStatus, resetDemoOrders } =
  ordersSlice.actions;

export const selectOrders = (state) => state.orders.orders;

export const selectOrderStats = createSelector([selectOrders], (orders) => {
  const activeOrders = orders.filter((order) => order.status !== "Cancelled");

  return {
    totalOrders: orders.length,
    pendingOrders: orders.filter(
      (order) => order.status === "Processing" || order.status === "Shipped",
    ).length,
    deliveredOrders: orders.filter((order) => order.status === "Delivered")
      .length,
    revenue: activeOrders.reduce(
      (total, order) => total + order.totals.total,
      0,
    ),
    customers: new Set(orders.map((order) => order.customer.email)).size,
  };
});

export const selectRecentOrders = createSelector([selectOrders], (orders) =>
  orders.slice(0, 5),
);

export const selectRevenueSeries = createSelector([selectOrders], (orders) => {
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date();
    day.setDate(day.getDate() - (6 - index));
    day.setHours(0, 0, 0, 0);

    const nextDay = new Date(day);
    nextDay.setDate(nextDay.getDate() + 1);

    const revenue = orders
      .filter((order) => order.status !== "Cancelled")
      .filter((order) => {
        const createdAt = new Date(order.createdAt);
        return createdAt >= day && createdAt < nextDay;
      })
      .reduce((total, order) => total + order.totals.total, 0);

    return {
      label: day.toLocaleDateString("en-US", { weekday: "short" }),
      date: day.toISOString(),
      revenue: Math.round(revenue * 100) / 100,
    };
  });
});

export default ordersSlice.reducer;
