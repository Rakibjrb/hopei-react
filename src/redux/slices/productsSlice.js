import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  getCategories,
  getProduct,
  getProducts,
} from "../../services/api";

function getErrorMessage(error) {
  return error?.message || "Something went wrong.";
}

export const fetchProducts = createAsyncThunk(
  "products/fetchProducts",
  async (_, { signal, rejectWithValue }) => {
    try {
      return await getProducts({ signal });
    } catch (error) {
      if (error.name === "AbortError") throw error;
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const fetchCategories = createAsyncThunk(
  "products/fetchCategories",
  async (_, { signal, rejectWithValue }) => {
    try {
      return await getCategories({ signal });
    } catch (error) {
      if (error.name === "AbortError") throw error;
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const fetchProductById = createAsyncThunk(
  "products/fetchProductById",
  async (id, { signal, rejectWithValue }) => {
    try {
      return await getProduct(id, { signal });
    } catch (error) {
      if (error.name === "AbortError") throw error;
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

const initialState = {
  items: [],
  categories: [],
  selected: null,
  listStatus: "idle",
  listError: null,
  categoriesStatus: "idle",
  categoriesError: null,
  detailStatus: "idle",
  detailError: null,
};

const productsSlice = createSlice({
  name: "products",
  initialState,
  reducers: {
    clearSelectedProduct(state) {
      state.selected = null;
      state.detailStatus = "idle";
      state.detailError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.listStatus = "loading";
        state.listError = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.listStatus = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        if (action.meta.aborted) return;
        state.listStatus = "failed";
        state.listError = action.payload;
      })
      .addCase(fetchCategories.pending, (state) => {
        state.categoriesStatus = "loading";
        state.categoriesError = null;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categoriesStatus = "succeeded";
        state.categories = action.payload;
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        if (action.meta.aborted) return;
        state.categoriesStatus = "failed";
        state.categoriesError = action.payload;
      })
      .addCase(fetchProductById.pending, (state) => {
        state.detailStatus = "loading";
        state.detailError = null;
        state.selected = null;
      })
      .addCase(fetchProductById.fulfilled, (state, action) => {
        state.detailStatus = "succeeded";
        state.selected = action.payload;

        const index = state.items.findIndex(
          (product) => product.id === action.payload.id,
        );
        if (index !== -1) state.items[index] = action.payload;
      })
      .addCase(fetchProductById.rejected, (state, action) => {
        if (action.meta.aborted) return;
        state.detailStatus = "failed";
        state.detailError = action.payload;
      });
  },
});

export const { clearSelectedProduct } = productsSlice.actions;

export const selectProductItems = (state) => state.products.items;
export const selectCategories = (state) => state.products.categories;
export const selectSelectedProduct = (state) => state.products.selected;
export const selectListStatus = (state) => state.products.listStatus;
export const selectListError = (state) => state.products.listError;
export const selectCategoriesStatus = (state) =>
  state.products.categoriesStatus;
export const selectDetailStatus = (state) => state.products.detailStatus;
export const selectDetailError = (state) => state.products.detailError;

export const selectProductById = (state, id) => {
  const numericId = Number(id);
  if (state.products.selected?.id === numericId) {
    return state.products.selected;
  }
  return (
    state.products.items.find((product) => product.id === numericId) ?? null
  );
};

export default productsSlice.reducer;
