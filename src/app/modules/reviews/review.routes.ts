import { Router } from "express";
import {
  createReview,
  getReview,
  getProductReviews,
  getMyReviews,
  updateReview,
  deleteReview,
  approveReview,
  getPendingReviews,
  getAllReviews,
} from "./review.controller";
import {
  createReviewValidation,
  updateReviewValidation,
} from "./review.validation";
import { authenticate, authorize } from "../../middlewares/auth";

const router = Router();

// Public routes
router.get("/product/:productId", getProductReviews);
router.get("/:reviewId", getReview);

// Customer routes
router.post(
  "/",
  authenticate,
  authorize("customer"),
  createReviewValidation,
  createReview,
);
router.get("/my/reviews", authenticate, authorize("customer"), getMyReviews);
router.put(
  "/:reviewId",
  authenticate,
  authorize("customer"),
  updateReviewValidation,
  updateReview,
);
router.delete(
  "/:reviewId",
  authenticate,
  authorize("customer", "admin"),
  deleteReview,
);

// Admin routes
router.get("/", authenticate, authorize("admin"), getAllReviews);
router.get(
  "/admin/pending",
  authenticate,
  authorize("admin"),
  getPendingReviews,
);
router.put(
  "/:reviewId/approve",
  authenticate,
  authorize("admin"),
  approveReview,
);

export default router;
