import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice";
import itemsReducer from "../features/items/itemsSlice";
import categoriesReducer from "../features/categories/categoriesSlice";
import claimsReducer from "../features/claims/claimsSlice";
import notificationsReducer from "../features/notifications/notificationsSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    items: itemsReducer,
    categories: categoriesReducer,
    claims: claimsReducer,
    notifications: notificationsReducer,
  },
});
