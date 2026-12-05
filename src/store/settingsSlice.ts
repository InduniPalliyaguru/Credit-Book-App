import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import * as settingsService from "@/service/settings.service"
import { DEFAULT_CREDIT_LIMIT } from "@/constants/config"
import { logoutThunk } from "./authSlice"
import { AppSettings } from "@/types"

type SettingsState = AppSettings & { loaded: boolean }

const initialState: SettingsState = {
  defaultCreditLimit: DEFAULT_CREDIT_LIMIT,
  remindersEnabled: true,
  biometricEnabled: false,
  smsLanguage: "si",
  loaded: false,
}

export const loadSettingsThunk = createAsyncThunk<Partial<AppSettings>, string>(
  "settings/load",
  async (uid) => settingsService.loadSettings(uid),
)

export const updateSettingsThunk = createAsyncThunk<
  Partial<AppSettings>,
  { uid: string; patch: Partial<AppSettings> }
>("settings/update", async ({ uid, patch }) => {
  await settingsService.updateSettings(uid, patch)
  return patch
})

const settingsSlice = createSlice({
  name: "settings",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadSettingsThunk.fulfilled, (state, action) => {
        Object.assign(state, action.payload)
        state.loaded = true
      })
      .addCase(loadSettingsThunk.rejected, (state) => {
        state.loaded = true
      })
      .addCase(updateSettingsThunk.fulfilled, (state, action) => {
        Object.assign(state, action.payload)
      })
      .addCase(logoutThunk.fulfilled, () => initialState)
  },
})

export default settingsSlice.reducer
