import { Router } from "express";
import {
  createPayment,
  getPayment,
  getMyPayments,
  getOrderPayments,
  updatePaymentStatus,
  getAllPayments,
  processRefund,
  getPaymentStats,
} from "./payment.controller";
import {
  createPaymentValidation,
  updatePaymentStatusValidation,
} from "./payment.validation";
import { authenticate, authorize } from "../../middlewares/auth";

const router = Router();

// Customer routes
router.post(
  "/",
  authenticate,
  authorize("customer"),
  createPaymentValidation,
  createPayment,
);
router.get("/my-payments", authenticate, authorize("customer"), getMyPayments);

// General routes (authenticated users)
router.get("/:paymentId", authenticate, getPayment);
router.get("/order/:orderId", authenticate, getOrderPayments);

// Admin routes
router.get("/", authenticate, authorize("admin"), getAllPayments);
router.put(
  "/:paymentId/status",
  authenticate,
  authorize("admin"),
  updatePaymentStatusValidation,
  updatePaymentStatus,
);
router.post(
  "/:paymentId/refund",
  authenticate,
  authorize("admin"),
  processRefund,
);
router.get("/admin/stats", authenticate, authorize("admin"), getPaymentStats);

export default router;
