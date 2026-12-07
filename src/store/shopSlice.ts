import {
  createAsyncThunk,
  createSlice,
  isFulfilled,
  isPending,
  isRejected,
} from "@reduxjs/toolkit"
import * as shopService from "@/service/shop.service"
import { getDataErrorKey } from "@/utils/firebaseError"
import { logoutThunk } from "./authSlice"
import { Shop, ShopInput } from "@/types"

interface ShopState {
  data: Shop | null
  loading: boolean
  error: string | null
}

const initialState: ShopState = { data: null, loading: false, error: null }

type ThunkConfig = { rejectValue: string }

export const fetchShop = createAsyncThunk<Shop | null, string, ThunkConfig>(
  "shop/fetch",
  async (uid, { rejectWithValue }) => {
    try {
      return await shopService.getShop(uid)
    } catch (e) {
      return rejectWithValue(getDataErrorKey(e))
    }
  },
)

export const saveShopThunk = createAsyncThunk<
  Shop,
  { uid: string; input: ShopInput },
  ThunkConfig
>("shop/save", async ({ uid, input }, { rejectWithValue }) => {
  try {
    return await shopService.saveShop(uid, input)
  } catch (e) {
    return rejectWithValue(getDataErrorKey(e))
  }
})

const shopSlice = createSlice({
  name: "shop",
  initialState,
  reducers: {
    clearShopError(state) {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchShop.fulfilled, (state, action) => {
        state.data = action.payload
      })
      .addCase(saveShopThunk.fulfilled, (state, action) => {
        state.data = action.payload
      })
      .addCase(logoutThunk.fulfilled, () => initialState)
      .addMatcher(isPending(fetchShop, saveShopThunk), (state) => {
        state.loading = true
        state.error = null
      })
      .addMatcher(isFulfilled(fetchShop, saveShopThunk), (state) => {
        state.loading = false
      })
      .addMatcher(isRejected(fetchShop, saveShopThunk), (state, action) => {
        state.loading = false
        state.error = (action.payload as string) ?? "error.generic"
      })
  },
})

export const { clearShopError } = shopSlice.actions
export default shopSlice.reducer
