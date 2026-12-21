import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { FetchApi } from "../../api/FetchApi";

export const getDashboardCounts = createAsyncThunk(
  "dashboard/getDashboardCounts",
  async (_, thunkAPI) => {
    const token = thunkAPI.getState()?.auth?.accessToken;

    try {
      const response = await FetchApi({
        endpoint: "/admin/dashboard/counts",
        method: "GET",
        token,
      });

      return response?.data;
    } catch (err) {
      return thunkAPI.rejectWithValue(
        err.message || "Failed to fetch dashboard counts",
      );
    }
  },
);

export const getDashboardBookings = createAsyncThunk(
  "dashboard/getDashboardBookings",
  async (date = null, thunkAPI) => {
    const token = thunkAPI.getState()?.auth?.accessToken;

    try {
      const endpoint = date
        ? `/admin/dashboard/bookings?date=${date}`
        : "/admin/dashboard/bookings";

      const response = await FetchApi({
        endpoint,
        method: "GET",
        token,
      });

      return response?.data;
    } catch (err) {
      return thunkAPI.rejectWithValue(
        err.message || "Failed to fetch dashboard bookings",
      );
    }
  },
);

export const getDashboardRecent = createAsyncThunk(
  "dashboard/getDashboardRecent",
  async (type, thunkAPI) => {
    const token = thunkAPI.getState()?.auth?.accessToken;

    try {
      const response = await FetchApi({
        endpoint: `/admin/dashboard/recent?type=${type}`,
        method: "GET",
        token,
      });

      return response?.data;
    } catch (err) {
      return thunkAPI.rejectWithValue(
        err.message || "Failed to fetch recent activity",
      );
    }
  },
);

const dashboardSlice = createSlice({
  name: "dashboard",
  initialState: {
    counts: null,
    bookings: [],
    recent: [],
    recentType: null,
    recentRequestId: null,
    recentError: null,
    loading: false,
    bookingsLoading: false,
    recentLoading: false,

    error: null,
  },
  reducers: {
    clearDashboardError(state) {
      state.error = null;
      state.recentError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getDashboardCounts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getDashboardCounts.fulfilled, (state, action) => {
        state.loading = false;
        state.counts = action.payload;
      })
      .addCase(getDashboardCounts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(getDashboardBookings.pending, (state) => {
        state.bookingsLoading = true;
        state.error = null;
      })
      .addCase(getDashboardBookings.fulfilled, (state, action) => {
        state.bookingsLoading = false;
        state.bookings = action.payload?.bookings || [];
      })
      .addCase(getDashboardBookings.rejected, (state, action) => {
        state.bookingsLoading = false;
        state.error = action.payload;
      })

      .addCase(getDashboardRecent.pending, (state, action) => {
        state.recentType = action.meta.arg;
        state.recentRequestId = action.meta.requestId;
        state.recentLoading = true;
        state.recentError = null;
      })
      .addCase(getDashboardRecent.fulfilled, (state, action) => {
        if (state.recentRequestId !== action.meta.requestId) return;
        const records = action.payload?.records ??
          (state.recentType === "contactus" ? action.payload?.messages : null);
        state.recentLoading = false;
        state.recent = Array.isArray(records) ? records : [];
      })
      .addCase(getDashboardRecent.rejected, (state, action) => {
        if (state.recentRequestId !== action.meta.requestId) return;
        state.recentLoading = false;
        state.recentError = action.payload ?? action.error.message;
      });
  },
});

export const { clearDashboardError } = dashboardSlice.actions;

export default dashboardSlice.reducer;
