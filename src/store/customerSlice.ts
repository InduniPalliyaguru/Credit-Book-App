import {
  createAsyncThunk,
  createSlice,
  isFulfilled,
  isPending,
  isRejected,
} from "@reduxjs/toolkit"
import * as customerService from "@/service/customer.service"
import { getDataErrorMessage } from "@/utils/firebaseError"
import { logoutThunk } from "./authSlice"
import { Customer, CustomerInput } from "@/types"
import { addTransactionThunk, deleteTransactionThunk } from "./transactionSlice"
import { signedAmount } from "@/utils/credit"

interface CustomerState {
  items: Customer[]
  loading: boolean
  error: string | null
}

const initialState: CustomerState = { items: [], loading: false, error: null }

type ThunkConfig = { rejectValue: string }

const sortByName = (list: Customer[]) =>
  [...list].sort((a, b) => a.name.localeCompare(b.name))

export const fetchCustomers = createAsyncThunk<Customer[], string, ThunkConfig>(
  "customers/fetch",
  async (userId, { rejectWithValue }) => {
    try {
      return await customerService.getCustomers(userId)
    } catch (e) {
      return rejectWithValue(getDataErrorMessage(e))
    }
  },
)

export const addCustomerThunk = createAsyncThunk<
  Customer,
  { userId: string; input: CustomerInput },
  ThunkConfig
>("customers/add", async ({ userId, input }, { rejectWithValue }) => {
  try {
    return await customerService.addCustomer(userId, input)
  } catch (e) {
    return rejectWithValue(getDataErrorMessage(e))
  }
})

export const updateCustomerThunk = createAsyncThunk<
  { id: string; input: CustomerInput },
  { id: string; input: CustomerInput },
  ThunkConfig
>("customers/update", async ({ id, input }, { rejectWithValue }) => {
  try {
    await customerService.updateCustomer(id, input)
    return { id, input }
  } catch (e) {
    return rejectWithValue(getDataErrorMessage(e))
  }
})

export const deleteCustomerThunk = createAsyncThunk<
  string,
  { id: string; userId: string },
  ThunkConfig
>("customers/delete", async ({ id, userId }, { rejectWithValue }) => {
  try {
    await customerService.deleteCustomer(userId, id)
    return id
  } catch (e) {
    return rejectWithValue(getDataErrorMessage(e))
  }
})

const customerSlice = createSlice({
  name: "customers",
  initialState,
  reducers: {
    clearCustomerError(state) {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCustomers.fulfilled, (state, action) => {
        state.items = sortByName(action.payload)
      })
      .addCase(addCustomerThunk.fulfilled, (state, action) => {
        state.items = sortByName([...state.items, action.payload])
      })
      .addCase(updateCustomerThunk.fulfilled, (state, action) => {
        const { id, input } = action.payload
        state.items = sortByName(
          state.items.map((c) => (c.id === id ? { ...c, ...input } : c)),
        )
      })
      .addCase(deleteCustomerThunk.fulfilled, (state, action) => {
        state.items = state.items.filter((c) => c.id !== action.payload)
      })
      .addCase(addTransactionThunk.fulfilled, (state, action) => {
        const t = action.payload
        const customer = state.items.find((c) => c.id === t.customerId)
        if (customer) {
          customer.balance += signedAmount(t)
          customer.lastTransactionAt = t.createdAt
        }
      })
      .addCase(deleteTransactionThunk.fulfilled, (state, action) => {
        const t = action.payload
        const customer = state.items.find((c) => c.id === t.customerId)
        if (customer) {
          customer.balance -= signedAmount(t)
        }
      })
      .addCase(logoutThunk.fulfilled, () => initialState)
      .addMatcher(
        isPending(
          fetchCustomers,
          addCustomerThunk,
          updateCustomerThunk,
          deleteCustomerThunk,
        ),
        (state) => {
          state.loading = true
          state.error = null
        },
      )
      .addMatcher(
        isFulfilled(
          fetchCustomers,
          addCustomerThunk,
          updateCustomerThunk,
          deleteCustomerThunk,
        ),
        (state) => {
          state.loading = false
        },
      )
      .addMatcher(
        isRejected(
          fetchCustomers,
          addCustomerThunk,
          updateCustomerThunk,
          deleteCustomerThunk,
        ),
        (state, action) => {
          state.loading = false
          state.error = (action.payload as string) ?? "Something went wrong."
        },
      )
  },
})

export const { clearCustomerError } = customerSlice.actions
export default customerSlice.reducer
