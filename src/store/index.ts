import { configureStore } from "@reduxjs/toolkit"
import authReducer from "./authSlice"
import customerReducer from "./customerSlice"
import transactionReducer from "./transactionSlice"
import settingsReducer from "./settingsSlice"

export const store = configureStore({
  reducer: {
    auth: authReducer,
    customers: customerReducer,
    transactions: transactionReducer,
    settings: settingsReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
