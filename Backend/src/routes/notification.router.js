import express from "express";
import authMiddleware from "../middlewares/authMiddleware.js";
import {
  getNotifications,
  getUnreadCount,
  markAsRead,
  deleteNotification,
} from "../controllers/notification.controller.js";

const { protect } = authMiddleware;
const router = express.Router();

router.get("/", protect, getNotifications);
router.get("/unread-count", protect, getUnreadCount);
router.patch("/:id/read", protect, markAsRead);
router.delete("/:id", protect, deleteNotification);

export default router;
