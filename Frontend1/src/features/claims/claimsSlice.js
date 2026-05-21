import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { claimService } from "../../services/api/claimService";

// Async thunks
export const submitClaim = createAsyncThunk(
  "claims/submitClaim",
  async ({ claimData, proofDocument }, { rejectWithValue }) => {
    try {
      const newClaim = await claimService.submitClaim(claimData, proofDocument);
      return newClaim;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to submit claim",
      );
    }
  },
);

export const fetchMyClaims = createAsyncThunk(
  "claims/fetchMyClaims",
  async (_, { rejectWithValue }) => {
    try {
      const claims = await claimService.getMyClaims();
      return claims;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch claims",
      );
    }
  },
);

export const fetchClaimsForItem = createAsyncThunk(
  "claims/fetchClaimsForItem",
  async (itemId, { rejectWithValue }) => {
    try {
      const claims = await claimService.getClaimsForItem(itemId);
      return claims;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch claims for item",
      );
    }
  },
);

export const approveClaim = createAsyncThunk(
  "claims/approveClaim",
  async ({ claimId, adminNotes }, { rejectWithValue }) => {
    try {
      const updatedClaim = await claimService.approveClaim(claimId, adminNotes);
      return updatedClaim;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to approve claim",
      );
    }
  },
);

export const rejectClaim = createAsyncThunk(
  "claims/rejectClaim",
  async ({ claimId, rejectionReason }, { rejectWithValue }) => {
    try {
      const updatedClaim = await claimService.rejectClaim(
        claimId,
        rejectionReason,
      );
      return updatedClaim;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to reject claim",
      );
    }
  },
);

export const deleteClaim = createAsyncThunk(
  "claims/deleteClaim",
  async (claimId, { rejectWithValue }) => {
    try {
      await claimService.deleteClaim(claimId);
      return claimId;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete claim",
      );
    }
  },
);

// Claims slice
const claimsSlice = createSlice({
  name: "claims",
  initialState: {
    myClaims: [],
    itemClaims: [],
    currentClaim: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCurrentClaim: (state, action) => {
      state.currentClaim = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Submit claim
      .addCase(submitClaim.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(submitClaim.fulfilled, (state, action) => {
        state.loading = false;
        state.myClaims.unshift(action.payload); // Add to beginning of list
      })
      .addCase(submitClaim.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch my claims
      .addCase(fetchMyClaims.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMyClaims.fulfilled, (state, action) => {
        state.loading = false;
        state.myClaims = action.payload;
      })
      .addCase(fetchMyClaims.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch claims for item
      .addCase(fetchClaimsForItem.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchClaimsForItem.fulfilled, (state, action) => {
        state.loading = false;
        state.itemClaims = action.payload;
      })
      .addCase(fetchClaimsForItem.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Approve claim
      .addCase(approveClaim.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(approveClaim.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.itemClaims.findIndex(
          (claim) => claim._id === action.payload._id,
        );
        if (index !== -1) {
          state.itemClaims[index] = action.payload;
        }
      })
      .addCase(approveClaim.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Reject claim
      .addCase(rejectClaim.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(rejectClaim.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.itemClaims.findIndex(
          (claim) => claim._id === action.payload._id,
        );
        if (index !== -1) {
          state.itemClaims[index] = action.payload;
        }
      })
      .addCase(rejectClaim.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Delete claim
      .addCase(deleteClaim.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteClaim.fulfilled, (state, action) => {
        state.loading = false;
        state.myClaims = state.myClaims.filter(
          (claim) => claim._id !== action.payload,
        );
      })
      .addCase(deleteClaim.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError, setCurrentClaim } = claimsSlice.actions;
export default claimsSlice.reducer;
