import api from "./apiClient";

export const claimService = {
  // Submit a claim
  submitClaim: async (claimData, proofDocument = null) => {
    try {
      const formData = new FormData();

      // Add text fields
      Object.keys(claimData).forEach((key) => {
        formData.append(key, claimData[key]);
      });

      // Add proof document if provided
      if (proofDocument) {
        formData.append("proofDocument", proofDocument);
      }

      const response = await api.post("/claims", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      return response.data.data;
    } catch (error) {
      throw error;
    }
  },

  // Get user's claims
  getMyClaims: async () => {
    try {
      const response = await api.get("/claims/my");
      return response.data.data;
    } catch (error) {
      throw error;
    }
  },

  // Get claims for a specific item
  getClaimsForItem: async (itemId) => {
    try {
      const response = await api.get(`/claims/item/${itemId}`);
      return response.data.data;
    } catch (error) {
      throw error;
    }
  },

  // Approve claim (item owner only)
  approveClaim: async (claimId, adminNotes = "") => {
    try {
      const response = await api.patch(`/claims/${claimId}/approve`, {
        adminNotes,
      });
      return response.data.data;
    } catch (error) {
      throw error;
    }
  },

  // Reject claim (item owner only)
  rejectClaim: async (claimId, rejectionReason = "") => {
    try {
      const response = await api.patch(`/claims/${claimId}/reject`, {
        rejectionReason,
      });
      return response.data.data;
    } catch (error) {
      throw error;
    }
  },

  // Delete a pending claim
  deleteClaim: async (claimId) => {
    try {
      const response = await api.delete(`/claims/${claimId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};
