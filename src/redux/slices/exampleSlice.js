import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  value: 0,
};

const exampleSlice = createSlice({
  name: "counter",
  initialState,
  reducers: {
    incremented: (state) => {
      state.value += 1;
    },
    decremented: (state) => {
      state.value -= 1;
    },
  },
});

export const { incremented, decremented } = exampleSlice.actions;
export default exampleSlice;
