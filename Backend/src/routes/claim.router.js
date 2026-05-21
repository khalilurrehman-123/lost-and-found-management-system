import express from "express";
import authMiddleware from "../middlewares/authMiddleware.js";
import upload from "../middlewares/uploadMiddleware.js";
import {
  submitClaim,
  getMyClaims,
  getClaimsForItem,
  approveClaim,
  rejectClaim,
  deleteClaim,
} from "../controllers/claim.controller.js";

const { protect } = authMiddleware;
const router = express.Router();

// Submit a claim (optional proof document upload)
router.post("/", protect, upload.single("proofDocument"), submitClaim);

// Get my submitted claims
router.get("/my", protect, getMyClaims);

// Get all claims for my item
router.get("/item/:itemId", protect, getClaimsForItem);

// Approve a claim
router.patch("/:claimId/approve", protect, approveClaim);

// Reject a claim
router.patch("/:claimId/reject", protect, rejectClaim);

// Delete a pending claim
router.delete("/:claimId", protect, deleteClaim);

export default router;
