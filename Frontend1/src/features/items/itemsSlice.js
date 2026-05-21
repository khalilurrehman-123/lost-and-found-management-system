import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { itemService } from "../../services/api/itemService";

// ─────────────────────────────────────────────
//  ASYNC THUNKS
// ─────────────────────────────────────────────

export const fetchItems = createAsyncThunk(
  "items/fetchItems",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await itemService.getItems(params);
      return { data: response, params };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch items"
      );
    }
  }
);

export const searchItems = createAsyncThunk(
  "items/searchItems",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await itemService.searchItems(params);
      return { data: response, params }; // ✅ consistent shape + pass params
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to search items"
      );
    }
  }
);

export const fetchItemById = createAsyncThunk(
  "items/fetchItemById",
  async (id, { rejectWithValue }) => {
    try {
      const response = await itemService.getItemById(id);
      return response;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch item"
      );
    }
  }
);

export const fetchSimilarItems = createAsyncThunk(
  "items/fetchSimilarItems",
  // ✅ Fixed: added = {} default to prevent destructuring crash
  async ({ category, status, location, limit = 4, page = 1 } = {}, { rejectWithValue }) => {
    try {
      const params = {
        category,
        status,
        page,
        limit,
        ...(location && {
          lat: location.lat,
          lng: location.lng,
          radius: location.radius || 10000,
        }),
      };
      const response = await itemService.searchItems(params);
      return response;
    } catch (error) {
      // Intentional: treat 404 as empty result instead of error
      if (error.response?.status === 404) {
        return { items: [], pagination: { total: 0, page, pages: 0, limit } };
      }
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch similar items"
      );
    }
  }
);

export const createItem = createAsyncThunk(
  "items/createItem",
  async ({ itemData, images }, { rejectWithValue }) => {
    try {
      const response = await itemService.createItem(itemData, images);
      return response;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to create item"
      );
    }
  }
);

export const updateItem = createAsyncThunk(
  "items/updateItem",
  async ({ id, itemData, images }, { rejectWithValue }) => {
    try {
      const response = await itemService.updateItem(id, itemData, images);
      return response;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to update item"
      );
    }
  }
);

export const deleteItem = createAsyncThunk(
  "items/deleteItem",
  async (id, { rejectWithValue }) => {
    try {
      await itemService.deleteItem(id);
      return id;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete item"
      );
    }
  }
);

// ─────────────────────────────────────────────
//  SLICE
// ─────────────────────────────────────────────

const itemsSlice = createSlice({
  name: "items",
  initialState: {
    items: [],
    currentItem: null,
    similarItems: [],
    filters: {
      search: "",
      category: "",
      status: "",
      dateFrom: "",
      dateTo: "",
      location: null,
      radius: 5000,
    },
    pagination: {
      page: 1,
      limit: 12,
      total: 0,
      pages: 1,
      hasMore: true,
    },
    loading: false,       // list fetching
    mutating: false,      // ✅ separate flag for create/update/delete
    itemLoading: false,   // ✅ separate flag for fetchItemById
    error: null,
    searchMode: false,
    similarItemsLoading: false,
    similarItemsError: null,
  },

  reducers: {
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
      state.pagination.page = 1;
    },
    clearFilters: (state) => {
      state.filters = {
        search: "",
        category: "",
        status: "",
        dateFrom: "",
        dateTo: "",
        location: null,
        radius: 5000,
      };
      state.pagination.page = 1;
    },
    setPagination: (state, action) => {
      state.pagination = { ...state.pagination, ...action.payload };
    },
    setSearchMode: (state, action) => {
      state.searchMode = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
    resetItems: (state) => {
      state.items = [];
      state.pagination.page = 1;
      state.pagination.hasMore = true;
      state.searchMode = false; // ✅ reset searchMode
      state.error = null;       // ✅ reset error
    },
  },

  extraReducers: (builder) => {
    builder

      // ── Fetch Items ──────────────────────────────────────────────────
      .addCase(fetchItems.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchItems.fulfilled, (state, action) => {
        state.loading = false;

        const { data, params } = action.payload;
        const requestedPage = params?.page ?? 1;

        state.pagination.page = requestedPage;
        if (params?.limit) state.pagination.limit = params.limit;

        const itemsArray = Array.isArray(data) ? data : (data?.items ?? []);
        const pagination = data?.pagination ?? null;

        if (requestedPage === 1) {
          state.items = itemsArray;
        } else {
          state.items = [...state.items, ...itemsArray];
        }

        if (pagination) {
          state.pagination.total = pagination.total;
          state.pagination.pages = pagination.pages;
          state.pagination.hasMore = requestedPage < pagination.pages;
        } else {
          state.pagination.hasMore = itemsArray.length === state.pagination.limit;
          state.pagination.total = state.items.length;
        }
      })
      .addCase(fetchItems.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ── Search Items ─────────────────────────────────────────────────
      .addCase(searchItems.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.searchMode = true;
      })
      .addCase(searchItems.fulfilled, (state, action) => {
        state.loading = false;

        const { data, params } = action.payload;
        const requestedPage = params?.page ?? 1; // ✅ use actual request page

        const itemsArray = Array.isArray(data) ? data : (data?.items ?? []);
        const pagination = data?.pagination ?? null;

        state.items = itemsArray;
        state.searchMode = true;
        state.pagination.page = requestedPage; // ✅ sync page

        if (pagination) {
          state.pagination.total = pagination.total;
          state.pagination.pages = pagination.pages;
          state.pagination.hasMore = requestedPage < pagination.pages; // ✅ fixed
        } else {
          state.pagination.hasMore = false;
        }
      })
      .addCase(searchItems.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.searchMode = false;
      })

      // ── Fetch Item By ID ─────────────────────────────────────────────
      .addCase(fetchItemById.pending, (state) => {
        state.itemLoading = true; // ✅ isolated loading flag
        state.error = null;
      })
      .addCase(fetchItemById.fulfilled, (state, action) => {
        state.itemLoading = false;
        state.currentItem = action.payload;
      })
      .addCase(fetchItemById.rejected, (state, action) => {
        state.itemLoading = false;
        state.error = action.payload;
      })

      // ── Similar Items ────────────────────────────────────────────────
      .addCase(fetchSimilarItems.pending, (state) => {
        state.similarItemsLoading = true;
        state.similarItemsError = null;
      })
      .addCase(fetchSimilarItems.fulfilled, (state, action) => {
        state.similarItemsLoading = false;
        state.similarItems = Array.isArray(action.payload)
          ? action.payload
          : (action.payload?.items ?? []);
      })
      .addCase(fetchSimilarItems.rejected, (state, action) => {
        state.similarItemsLoading = false;
        state.similarItemsError = action.payload;
        state.similarItems = [];
      })

      // ── Create Item ──────────────────────────────────────────────────
      .addCase(createItem.pending, (state) => {
        state.mutating = true; // ✅ isolated mutation flag
        state.error = null;
      })
      .addCase(createItem.fulfilled, (state, action) => {
        state.mutating = false;
        // ✅ Only prepend if not in search/filtered mode
        if (action.payload && !state.searchMode) {
          state.items.unshift(action.payload);
        }
      })
      .addCase(createItem.rejected, (state, action) => {
        state.mutating = false;
        state.error = action.payload;
      })

      // ── Update Item ──────────────────────────────────────────────────
      .addCase(updateItem.pending, (state) => {
        state.mutating = true;
        state.error = null;
      })
      .addCase(updateItem.fulfilled, (state, action) => {
        state.mutating = false;
        const updatedItem = action.payload;
        // ✅ Handle both _id and id fields
        const itemId = updatedItem._id || updatedItem.id;
        const index = state.items.findIndex(
          (i) => (i._id || i.id) === itemId
        );
        if (index !== -1) state.items[index] = updatedItem;
        if ((state.currentItem?._id || state.currentItem?.id) === itemId) {
          state.currentItem = updatedItem;
        }
      })
      .addCase(updateItem.rejected, (state, action) => {
        state.mutating = false;
        state.error = action.payload;
      })

      // ── Delete Item ──────────────────────────────────────────────────
      .addCase(deleteItem.pending, (state) => {
        state.mutating = true;
        state.error = null;
      })
      .addCase(deleteItem.fulfilled, (state, action) => {
        state.mutating = false;
        state.items = state.items.filter(
          (i) => (i._id || i.id) !== action.payload
        );
        if (
          (state.currentItem?._id || state.currentItem?.id) === action.payload
        ) {
          state.currentItem = null;
        }
      })
      .addCase(deleteItem.rejected, (state, action) => {
        state.mutating = false;
        state.error = action.payload;
      });
  },
});

export const {
  setFilters,
  clearFilters,
  setPagination,
  setSearchMode,
  clearError,
  resetItems,
} = itemsSlice.actions;

export default itemsSlice.reducer;