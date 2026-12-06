import { configureStore } from "@reduxjs/toolkit";
import exampleSlice from "./slices/exampleSlice";

const store = configureStore({
  reducer: exampleSlice.reducer,
});

export default store;
