import asyncHandler from "../utils/asyncHandler.js";
import Claim from "../models/claim.model.js";
import Item from "../models/item.model.js";
import Notification from "../models/notification.model.js";
import apiError from "../utils/apiError.js";
import apiResponse from "../utils/apiResponse.js";

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/claims — Submit a claim
// ─────────────────────────────────────────────────────────────────────────────
export const submitClaim = asyncHandler(async (req, res) => {
  const { itemId, proofDescription } = req.body;

  // Validate required fields
  if (!itemId || !proofDescription) {
    throw new apiError(400, "Item ID and proof description are required");
  }

  // Check item exists
  const item = await Item.findById(itemId).populate("user", "username email");
  if (!item) throw new apiError(404, "Item not found");

  // Only found items can be claimed
  if (item.status !== "found") {
    throw new apiError(400, "Only found items can be claimed");
  }

  // Prevent owner claiming their own item
  if (item.user._id.toString() === req.user._id.toString()) {
    throw new apiError(400, "You cannot claim your own item");
  }

  // Prevent duplicate claims
  const existingClaim = await Claim.findOne({
    item:      itemId,
    claimant:  req.user._id,
    status:    "Pending",
  });
  if (existingClaim) {
    throw new apiError(400, "You already have a pending claim for this item");
  }

  // Handle proof document upload if file sent
  const proofDocument = req.file ? req.file.path : undefined;

  // Create claim
  const claim = await Claim.create({
    item:             itemId,
    claimant:         req.user._id,
    proofDescription,
    proofDocument,
    status:           "Pending",
  });

  // Notify the item owner about the new claim
  await Notification.create({
    recipient: item.user._id,
    type:      "Claim Update",
    title:     "New Claim Submitted",
    message:   `Someone submitted a claim for your item "${item.title}".`,
    item:      item._id,
    claim:     claim._id,
  });

  return res
    .status(201)
    .json(new apiResponse(201, claim, "Claim submitted successfully"));
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/claims/my — Get logged in user's claims
// ─────────────────────────────────────────────────────────────────────────────
export const getMyClaims = asyncHandler(async (req, res) => {
  const claims = await Claim.find({ claimant: req.user._id })
    .populate("item", "title status images")
    .populate("reviewedBy", "username email")
    .sort({ createdAt: -1 });

  return res
    .status(200)
    .json(new apiResponse(200, claims, "Claims fetched successfully"));
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/claims/item/:itemId — Get all claims for a specific item
// ─────────────────────────────────────────────────────────────────────────────
export const getClaimsForItem = asyncHandler(async (req, res) => {
  const { itemId } = req.params;

  // Only item owner can see claims on their item
  const item = await Item.findById(itemId);
  if (!item) throw new apiError(404, "Item not found");

  if (item.user.toString() !== req.user._id.toString()) {
    throw new apiError(403, "Not authorized to view these claims");
  }

  const claims = await Claim.find({ item: itemId })
    .populate("claimant", "username email")
    .sort({ createdAt: -1 });

  return res
    .status(200)
    .json(new apiResponse(200, claims, "Claims fetched successfully"));
});

// ─────────────────────────────────────────────────────────────────────────────
// PATCH /api/claims/:claimId/approve — Approve a claim
// ─────────────────────────────────────────────────────────────────────────────
export const approveClaim = asyncHandler(async (req, res) => {
  const { claimId } = req.params;
  const { adminNotes } = req.body;

  const claim = await Claim.findById(claimId)
    .populate("item")
    .populate("claimant", "username email");

  if (!claim) throw new apiError(404, "Claim not found");

  // Only item owner can approve
  if (claim.item.user.toString() !== req.user._id.toString()) {
    throw new apiError(403, "Not authorized to approve this claim");
  }

  if (claim.status !== "Pending") {
    throw new apiError(400, `Claim is already ${claim.status}`);
  }

  // Approve this claim
  claim.status     = "Approved";
  claim.reviewedBy = req.user._id;
  claim.reviewedAt = new Date();
  claim.adminNotes = adminNotes || "";
  await claim.save();

  // Reject all other pending claims for same item
  await Claim.updateMany(
    {
      item:   claim.item._id,
      _id:    { $ne: claimId },
      status: "Pending",
    },
    {
      status:     "Rejected",
      reviewedBy: req.user._id,
      reviewedAt: new Date(),
      adminNotes: "Another claim was approved for this item",
    }
  );

  // Notify the claimant — approved
  await Notification.create({
    recipient: claim.claimant._id,
    type:      "Claim Update",
    title:     "Claim Approved ✅",
    message:   `Your claim for item "${claim.item.title}" has been approved.`,
    item:      claim.item._id,
    claim:     claim._id,
  });

  return res
    .status(200)
    .json(new apiResponse(200, claim, "Claim approved successfully"));
});

// ─────────────────────────────────────────────────────────────────────────────
// PATCH /api/claims/:claimId/reject — Reject a claim
// ─────────────────────────────────────────────────────────────────────────────
export const rejectClaim = asyncHandler(async (req, res) => {
  const { claimId } = req.params;
  const { adminNotes } = req.body;

  const claim = await Claim.findById(claimId)
    .populate("item")
    .populate("claimant", "username email");

  if (!claim) throw new apiError(404, "Claim not found");

  // Only item owner can reject
  if (claim.item.user.toString() !== req.user._id.toString()) {
    throw new apiError(403, "Not authorized to reject this claim");
  }

  if (claim.status !== "Pending") {
    throw new apiError(400, `Claim is already ${claim.status}`);
  }

  // Reject claim
  claim.status     = "Rejected";
  claim.reviewedBy = req.user._id;
  claim.reviewedAt = new Date();
  claim.adminNotes = adminNotes || "";
  await claim.save();

  // Notify the claimant — rejected
  await Notification.create({
    recipient: claim.claimant._id,
    type:      "Claim Update",
    title:     "Claim Rejected ❌",
    message:   `Your claim for item "${claim.item.title}" has been rejected. ${adminNotes ? `Reason: ${adminNotes}` : ""}`,
    item:      claim.item._id,
    claim:     claim._id,
  });

  return res
    .status(200)
    .json(new apiResponse(200, claim, "Claim rejected successfully"));
});

// ─────────────────────────────────────────────────────────────────────────────
// DELETE /api/claims/:claimId — Delete a pending claim
// ─────────────────────────────────────────────────────────────────────────────
export const deleteClaim = asyncHandler(async (req, res) => {
  const { claimId } = req.params;

  const claim = await Claim.findById(claimId);
  if (!claim) throw new apiError(404, "Claim not found");

  // Only claimant can delete their own claim
  if (claim.claimant.toString() !== req.user._id.toString()) {
    throw new apiError(403, "Not authorized to delete this claim");
  }

  // Can only delete pending claims
  if (claim.status !== "Pending") {
    throw new apiError(400, "Only pending claims can be deleted");
  }

  await claim.deleteOne();

  return res
    .status(200)
    .json(new apiResponse(200, null, "Claim deleted successfully"));
});