import api from "./apiClient";

export const categoryService = {
  // Get all categories
  getCategories: async () => {
    try {
      const response = await api.get("/categories");
      return response.data.data.data; // The API returns { statusCode, data: { count, data } }
    } catch (error) {
      throw error;
    }
  },

  // Create new category
  createCategory: async (categoryData) => {
    try {
      const response = await api.post("/categories", categoryData);
      return response.data.data;
    } catch (error) {
      throw error;
    }
  },
};
