import { Router } from "express";
import { ProductController } from "./product.controller";
import { productValidation } from "./product.validation";
import { validateRequest } from "../../middlewares/validation";
import { authenticate, authorize } from "../../middlewares/auth";

const router = Router();

// Public routes
router.get("/", ProductController.getAllProducts);
router.get("/:productId", ProductController.getProductById);
router.get("/vendor/:vendorId", ProductController.getProductsByVendor);
router.get("/category/:categoryId", ProductController.getProductsByCategory);

// Protected routes (require authentication)
router.use(authenticate);

// Vendor and Admin routes
router.post(
  "/",
  authorize("vendor", "admin"),
  productValidation.create,
  validateRequest,
  ProductController.createProduct,
);
router.put(
  "/:productId",
  authorize("vendor", "admin"),
  productValidation.update,
  validateRequest,
  ProductController.updateProduct,
);
router.delete(
  "/:productId",
  authorize("vendor", "admin"),
  ProductController.deleteProduct,
);

// Vendor specific routes
router.get(
  "/my/products",
  authorize("vendor"),
  ProductController.getMyProducts,
);

// Admin only routes
router.patch(
  "/:productId/toggle-status",
  authorize("admin"),
  ProductController.toggleProductStatus,
);

export default router;
