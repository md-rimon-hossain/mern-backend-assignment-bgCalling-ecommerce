import { Router } from "express";
import { CategoryController } from "./category.controller";
import { categoryValidation } from "./category.validation";
import { validateRequest } from "../../middlewares/validation";
import { authenticate, authorize } from "../../middlewares/auth";

const router = Router();

// Public routes
router.get("/dropdown", CategoryController.getCategoriesForDropdown);
router.get("/", CategoryController.getAllCategories);
router.get("/:categoryId", CategoryController.getCategoryById);

// Admin and Vendor routes (require authentication)
router.use(authenticate);

// Admin only routes
router.post(
  "/",
  authorize("admin"),
  categoryValidation.create,
  validateRequest,
  CategoryController.createCategory,
);
router.put(
  "/:categoryId",
  authorize("admin"),
  categoryValidation.update,
  validateRequest,
  CategoryController.updateCategory,
);
router.delete(
  "/:categoryId",
  authorize("admin"),
  CategoryController.deleteCategory,
);
router.patch(
  "/:categoryId/toggle-status",
  authorize("admin"),
  CategoryController.toggleCategoryStatus,
);

export default router;
