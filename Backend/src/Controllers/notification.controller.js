import asyncHandler from "../utils/asyncHandler.js";
import Notification from "../models/notification.model.js";
import apiError from "../utils/apiError.js";
import apiResponse from "../utils/apiResponse.js";

// GET /api/notifications — get logged in user's notifications
const getNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({
    recipient: req.user._id,
  })
    .populate("item", "title status images")
    .sort({ createdAt: -1 });

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return res
    .status(200)
    .json(
      new apiResponse(
        200,
        { unreadCount, notifications },
        "Notifications fetched"
      )
    );
});

// GET /api/v1/notifications/unread-count — get unread count only
const getUnreadCount = asyncHandler(async (req, res) => {
  const unreadCount = await Notification.countDocuments({
    recipient: req.user._id,
    isRead: false,
  });

  return res
    .status(200)
    .json(
      new apiResponse(
        200,
        { count: unreadCount },
        "Unread notifications count fetched"
      )
    );
});

// PATCH /api/notifications/:id/read — mark as read
const markAsRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, recipient: req.user._id },
    { isRead: true },
    { new: true }
  );

  if (!notification) throw new apiError(404, "Notification not found");

  return res
    .status(200)
    .json(new apiResponse(200, notification, "Marked as read"));
});

// DELETE /api/notifications/:id
const deleteNotification = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndDelete({
    _id: req.params.id,
    recipient: req.user._id,
  });

  if (!notification) throw new apiError(404, "Notification not found");

  return res
    .status(200)
    .json(new apiResponse(200, null, "Notification deleted"));
});

export { getNotifications, getUnreadCount, markAsRead, deleteNotification };
