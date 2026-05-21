import api from "./apiClient";
 
export const itemService = {
  // Get all items with optional filters
  getItems: async (params = {}) => {
    try {
      const response = await api.get("/items", { params });
      // response.data = { statusCode, data: { items, pagination }, success }
      // response.data.data = { items, pagination }  ← this is what we want
      return response.data.data;
    } catch (error) {
      throw error;
    }
  },
 
  // Search items with filters
  searchItems: async (params = {}) => {
    try {
      const response = await api.get("/items/search", { params });
      return response.data.data;
    } catch (error) {
      throw error;
    }
  },
 
  // Get single item by ID
  getItemById: async (id) => {
    try {
      const response = await api.get(`/items/${id}`);
      return response.data.data;
    } catch (error) {
      throw error;
    }
  },
 
  // Create new item
  createItem: async (itemData, images = []) => {
    try {
      const formData = new FormData();
      Object.keys(itemData).forEach((key) => {
        if (itemData[key] !== null && itemData[key] !== undefined) {
          if (typeof itemData[key] === "object") {
            formData.append(key, JSON.stringify(itemData[key]));
          } else {
            formData.append(key, itemData[key]);
          }
        }
      });
      images.forEach((image) => formData.append("images", image));
 
      const response = await api.post("/items", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return response.data.data;
    } catch (error) {
      throw error;
    }
  },
 
  // Update item
  updateItem: async (id, itemData, images = []) => {
    try {
      const formData = new FormData();
      Object.keys(itemData).forEach((key) => {
        if (itemData[key] !== null && itemData[key] !== undefined) {
          if (typeof itemData[key] === "object") {
            formData.append(key, JSON.stringify(itemData[key]));
          } else {
            formData.append(key, itemData[key]);
          }
        }
      });
      images.forEach((image) => formData.append("images", image));
 
      const response = await api.put(`/items/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return response.data.data;
    } catch (error) {
      throw error;
    }
  },
 
  // Delete item
  deleteItem: async (id) => {
    try {
      const response = await api.delete(`/items/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};
