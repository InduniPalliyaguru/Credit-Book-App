import {
  createAsyncThunk,
  createSlice,
  isFulfilled,
  isPending,
  isRejected,
  PayloadAction,
} from "@reduxjs/toolkit"
import * as transactionService from "@/service/transaction.service"
import { getDataErrorMessage } from "@/utils/firebaseError"
import { logoutThunk } from "./authSlice"
import { Transaction, TransactionInput } from "@/types"

interface TransactionState {
  items: Transaction[]
  loading: boolean
  error: string | null
}

const initialState: TransactionState = {
  items: [],
  loading: false,
  error: null,
}

type ThunkConfig = { rejectValue: string }

const sortNewest = (list: Transaction[]) =>
  [...list].sort((a, b) => b.createdAt - a.createdAt)

export const fetchTransactions = createAsyncThunk<
  Transaction[],
  string,
  ThunkConfig
>("transactions/fetch", async (userId, { rejectWithValue }) => {
  try {
    return await transactionService.getTransactions(userId)
  } catch (e) {
    return rejectWithValue(getDataErrorMessage(e))
  }
})

export const addTransactionThunk = createAsyncThunk<
  Transaction,
  { userId: string; input: TransactionInput },
  ThunkConfig
>("transactions/add", async ({ userId, input }, { rejectWithValue }) => {
  try {
    return await transactionService.addTransaction(userId, input)
  } catch (e) {
    return rejectWithValue(getDataErrorMessage(e))
  }
})

export const deleteTransactionThunk = createAsyncThunk<
  Transaction,
  Transaction,
  ThunkConfig
>("transactions/delete", async (transaction, { rejectWithValue }) => {
  try {
    await transactionService.deleteTransaction(transaction)
    return transaction
  } catch (e) {
    return rejectWithValue(getDataErrorMessage(e))
  }
})

const transactionSlice = createSlice({
  name: "transactions",
  initialState,
  reducers: {
    clearTransactionError(state) {
      state.error = null
    },
    removeTransactionsOfCustomer(state, action: PayloadAction<string>) {
      state.items = state.items.filter((t) => t.customerId !== action.payload)
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTransactions.fulfilled, (state, action) => {
        state.items = sortNewest(action.payload)
      })
      .addCase(addTransactionThunk.fulfilled, (state, action) => {
        state.items = [action.payload, ...state.items]
      })
      .addCase(deleteTransactionThunk.fulfilled, (state, action) => {
        state.items = state.items.filter((t) => t.id !== action.payload.id)
      })
      .addCase(logoutThunk.fulfilled, () => initialState)
      .addMatcher(
        isPending(
          fetchTransactions,
          addTransactionThunk,
          deleteTransactionThunk,
        ),
        (state) => {
          state.loading = true
          state.error = null
        },
      )
      .addMatcher(
        isFulfilled(
          fetchTransactions,
          addTransactionThunk,
          deleteTransactionThunk,
        ),
        (state) => {
          state.loading = false
        },
      )
      .addMatcher(
        isRejected(
          fetchTransactions,
          addTransactionThunk,
          deleteTransactionThunk,
        ),
        (state, action) => {
          state.loading = false
          state.error = (action.payload as string) ?? "Something went wrong."
        },
      )
  },
})

export const { clearTransactionError, removeTransactionsOfCustomer } =
  transactionSlice.actions
export default transactionSlice.reducer
