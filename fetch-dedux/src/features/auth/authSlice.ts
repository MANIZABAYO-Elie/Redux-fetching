import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";

// Response type from DummyJSON login
interface LoginResponse {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  gender: string;
  image: string;
  token: string;
}

// State interface
interface AuthState {
  user: { username: string; id: number } | null;
  token: string | null;
  loading: boolean;
  error: string | null;
}

// Helper to get initial state from localStorage
const getInitialState = (): AuthState => {
  const token = localStorage.getItem("token");
  const user = localStorage.getItem("user");
  return {
    token,
    user: user ? JSON.parse(user) : null,
    loading: false,
    error: null,
  };
};

const initialState: AuthState = getInitialState();

// Async thunk for login
export const loginUser = createAsyncThunk<
  LoginResponse, // returned type
  { username: string; password: string }, // argument type
  { rejectValue: string } // reject type
>(
  "auth/loginUser",
  async (credentials, thunkAPI) => {
    try {
      const response = await axios.post<LoginResponse>(
        "https://dummyjson.com/auth/login",
        credentials,
        { headers: { "Content-Type": "application/json" } }
      );
      return response.data;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Login failed"
      );
    }
  }
);

// Auth slice
const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout(state) {
      state.user = null;
      state.token = null;
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        loginUser.fulfilled,
        (state, action: PayloadAction<LoginResponse>) => {
          state.loading = false;
          state.user = { username: action.payload.username, id: action.payload.id };
          state.token = action.payload.token;
          // Save to localStorage
          localStorage.setItem("token", action.payload.token);
          localStorage.setItem(
            "user",
            JSON.stringify({ username: action.payload.username, id: action.payload.id })
          );
        }
      )
      .addCase(
        loginUser.rejected,
        (state, action: PayloadAction<string | undefined>) => {
          state.loading = false;
          state.error = action.payload || "Login failed";
        }
      );
  },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;
