import { Router } from "express";
import {
  createNotification,
  getMyNotifications,
  getNotification,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  deleteAllNotifications,
  getAllNotifications,
  getNotificationStats,
} from "./notification.controller";
import { createNotificationValidation } from "./notification.validation";
import { authenticate, authorize } from "../../middlewares/auth";

const router = Router();

// User routes (authenticated users)
router.get("/my", authenticate, getMyNotifications);
router.get("/:notificationId", authenticate, getNotification);
router.put("/:notificationId/read", authenticate, markAsRead);
router.put("/mark-all-read", authenticate, markAllAsRead);
router.delete("/:notificationId", authenticate, deleteNotification);
router.delete("/my/all", authenticate, deleteAllNotifications);

// Admin routes
router.post(
  "/",
  authenticate,
  authorize("admin"),
  createNotificationValidation,
  createNotification,
);
router.get("/", authenticate, authorize("admin"), getAllNotifications);
router.get(
  "/admin/stats",
  authenticate,
  authorize("admin"),
  getNotificationStats,
);

export default router;
