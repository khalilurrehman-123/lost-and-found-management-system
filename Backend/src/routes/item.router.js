import express from "express";
import authMiddleware from "../middlewares/authMiddleware.js";
const { protect } = authMiddleware;
import upload from "../middlewares/uploadMiddleware.js";
import {
  createItem,
  getItems,
  getItemById,
  updateItem,
  deleteItem,
  searchItems,
} from "../controllers/item.controller.js";

const router = express.Router();

// Public
router.get("/search", searchItems);
router.get("/", getItems);
router.get("/:id", getItemById);

// Protected — upload.array("images", 5) handles up to 5 files
router.post("/", protect, upload.array("images", 5), createItem);
router.put("/:id", protect, upload.array("images", 5), updateItem);
router.delete("/:id", protect, deleteItem);

export default router;
