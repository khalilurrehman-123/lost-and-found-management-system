import api from "./apiClient";

export const authService = {
  // Register user
  register: async (userData) => {
    console.log(
      "authService: Making API call to /user/register with:",
      userData,
    );
    try {
      const response = await api.post("/user/register", userData);
      console.log("authService: API response:", response);
      console.log("authService: Returning:", response.data.data);
      return response.data.data; // Return the data object directly
    } catch (error) {
      console.error("authService: API call failed:", error);
      throw error;
    }
  },

  // Login user
  login: async (credentials) => {
    console.log(
      "authService: Making API call to /user/login with:",
      credentials,
    );
    try {
      const response = await api.post("/user/login", credentials);
      console.log("authService: API response:", response);
      return response.data.data;
    } catch (error) {
      console.error("authService: API call failed:", error);
      throw error;
    }
  },

  // Get current user
  getCurrentUser: async () => {
    console.log("authService: Making API call to /user/me");
    try {
      const response = await api.get("/user/me");
      console.log("authService: API response:", response);
      return response.data.data;
    } catch (error) {
      console.error("authService: API call failed:", error);
      throw error;
    }
  },
};
