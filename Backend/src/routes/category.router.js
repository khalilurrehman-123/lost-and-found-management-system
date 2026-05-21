import express from "express";
const router = express.Router();
import authMiddleware from "../middlewares/authMiddleware.js";
const { protect, authorizeRoles } = authMiddleware;
import {
  createCategory,
  getCategories,
} from "../Controllers/category.controller.js";

router.get("/", getCategories);
router.post("/", protect, authorizeRoles("admin"), createCategory);

export default router;
