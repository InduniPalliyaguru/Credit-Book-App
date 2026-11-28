import {
  createAsyncThunk,
  createSlice,
  isFulfilled,
  isPending,
  isRejected,
  PayloadAction,
} from "@reduxjs/toolkit"
import * as authService from "@/service/auth.service"
import { getAuthErrorMessage } from "@/utils/firebaseError"
import { AuthUser } from "@/types"

interface AuthState {
  user: AuthUser | null
  initializing: boolean
  loading: boolean
  error: string | null
}

const initialState: AuthState = {
  user: null,
  initializing: true,
  loading: false,
  error: null,
}

type ThunkConfig = { rejectValue: string }

export const loginThunk = createAsyncThunk<
  AuthUser,
  { email: string; password: string },
  ThunkConfig
>("auth/login", async ({ email, password }, { rejectWithValue }) => {
  try {
    return await authService.login(email, password)
  } catch (e) {
    return rejectWithValue(getAuthErrorMessage(e))
  }
})

export const registerThunk = createAsyncThunk<
  AuthUser,
  { shopName: string; email: string; password: string },
  ThunkConfig
>(
  "auth/register",
  async ({ shopName, email, password }, { rejectWithValue }) => {
    try {
      return await authService.register(shopName, email, password)
    } catch (e) {
      return rejectWithValue(getAuthErrorMessage(e))
    }
  },
)

export const logoutThunk = createAsyncThunk<void, void, ThunkConfig>(
  "auth/logout",
  async (_, { rejectWithValue }) => {
    try {
      await authService.logout()
    } catch (e) {
      return rejectWithValue(getAuthErrorMessage(e))
    }
  },
)

export const resetPasswordThunk = createAsyncThunk<void, string, ThunkConfig>(
  "auth/resetPassword",
  async (email, { rejectWithValue }) => {
    try {
      await authService.sendResetEmail(email)
    } catch (e) {
      return rejectWithValue(getAuthErrorMessage(e))
    }
  },
)

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser(state, action: PayloadAction<AuthUser | null>) {
      state.user = action.payload
      state.initializing = false
    },
    clearError(state) {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginThunk.fulfilled, (state, action) => {
        state.user = action.payload
      })
      .addCase(registerThunk.fulfilled, (state, action) => {
        state.user = action.payload
      })
      .addMatcher(
        isPending(loginThunk, registerThunk, logoutThunk, resetPasswordThunk),
        (state) => {
          state.loading = true
          state.error = null
        },
      )
      .addMatcher(
        isFulfilled(loginThunk, registerThunk, logoutThunk, resetPasswordThunk),
        (state) => {
          state.loading = false
        },
      )
      .addMatcher(
        isRejected(loginThunk, registerThunk, logoutThunk, resetPasswordThunk),
        (state, action) => {
          state.loading = false
          state.error = (action.payload as string) ?? "Something went wrong."
        },
      )
  },
})

export const { setUser, clearError } = authSlice.actions
export default authSlice.reducer
