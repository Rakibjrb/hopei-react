import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { DEMO_ACCOUNT, GUEST_PROFILE, stripPassword } from "../../data/demoUsers";
import { STORAGE_KEYS } from "../../lib/constants";
import { readStorage, writeStorage } from "../../lib/storage";

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async ({ email, password }, { rejectWithValue }) => {
    await delay(550);

    const normalizedEmail = email.trim().toLowerCase();
    const accounts = readStorage(STORAGE_KEYS.accounts, [DEMO_ACCOUNT]);
    const account = accounts.find(
      (entry) =>
        entry.email.toLowerCase() === normalizedEmail &&
        entry.password === password,
    );

    if (!account) {
      return rejectWithValue(
        "Invalid email or password. Try the demo account shown below.",
      );
    }

    return stripPassword(account);
  },
);

export const registerUser = createAsyncThunk(
  "auth/registerUser",
  async ({ firstName, lastName, email, password }, { rejectWithValue }) => {
    await delay(550);

    const normalizedEmail = email.trim().toLowerCase();
    const accounts = readStorage(STORAGE_KEYS.accounts, [DEMO_ACCOUNT]);

    if (accounts.some((entry) => entry.email.toLowerCase() === normalizedEmail)) {
      return rejectWithValue("An account with this email already exists.");
    }

    const account = {
      id: `u-${Date.now()}`,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      password,
      phone: "",
      address: "",
      city: "",
      state: "",
      zip: "",
      country: "United States",
      role: "Customer",
    };

    writeStorage(STORAGE_KEYS.accounts, [...accounts, account]);
    return stripPassword(account);
  },
);

export const saveProfile = createAsyncThunk(
  "auth/saveProfile",
  async (changes, { getState }) => {
    const { user, profile } = getState().auth;
    const base = user ?? profile ?? GUEST_PROFILE;
    const updated = { ...base, ...changes };

    const accounts = readStorage(STORAGE_KEYS.accounts, [DEMO_ACCOUNT]);
    const index = accounts.findIndex((entry) => entry.id === updated.id);

    if (index !== -1) {
      accounts[index] = { ...accounts[index], ...changes };
      writeStorage(STORAGE_KEYS.accounts, accounts);
    }

    return updated;
  },
);

const initialState = {
  user: readStorage(STORAGE_KEYS.auth, null),
  profile: readStorage(STORAGE_KEYS.profile, GUEST_PROFILE),
  status: "idle",
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout(state) {
      state.user = null;
      state.profile = GUEST_PROFILE;
      state.status = "idle";
      state.error = null;
    },
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.user = action.payload;
        state.profile = action.payload;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(registerUser.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.user = action.payload;
        state.profile = action.payload;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(saveProfile.fulfilled, (state, action) => {
        state.profile = action.payload;
        if (state.user?.id === action.payload.id) {
          state.user = action.payload;
        }
      });
  },
});

export const { logout, clearAuthError } = authSlice.actions;

export const selectCurrentUser = (state) => state.auth.user;
export const selectProfile = (state) => state.auth.profile;
export const selectAuthStatus = (state) => state.auth.status;
export const selectAuthError = (state) => state.auth.error;
export const selectIsAuthenticated = (state) => Boolean(state.auth.user);

export default authSlice.reducer;
