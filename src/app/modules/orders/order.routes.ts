import { Router } from "express";
import {
  createOrder,
  getOrder,
  getMyOrders,
  getVendorOrders,
  updateOrderStatus,
  getAllOrders,
  cancelOrder,
  getOrderStats,
} from "./order.controller";
import {
  createOrderValidation,
  updateOrderStatusValidation,
} from "./order.validation";
import { authenticate, authorize } from "../../middlewares/auth";

const router = Router();

// Customer routes
router.post(
  "/",
  authenticate,
  authorize("customer"),
  createOrderValidation,
  createOrder,
);
router.get("/my", authenticate, authorize("customer"), getMyOrders);
router.put(
  "/:orderId/cancel",
  authenticate,
  authorize("customer"),
  cancelOrder,
);

// Vendor routes
router.get(
  "/vendor-orders",
  authenticate,
  authorize("vendor"),
  getVendorOrders,
);

// General routes (authenticated users)
router.get("/:orderId", authenticate, getOrder);

// Admin and Vendor routes
router.put(
  "/:orderId/status",
  authenticate,
  authorize("admin", "vendor"),
  updateOrderStatusValidation,
  updateOrderStatus,
);

// Admin routes
router.get("/", authenticate, authorize("admin"), getAllOrders);
router.get("/admin/stats", authenticate, authorize("admin"), getOrderStats);

export default router;
