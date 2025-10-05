import { Router } from "express";
import { UserController } from "./user.controller";
import { userValidation } from "./user.validation";
import { validateRequest } from "../../middlewares/validation";
import { authenticate, authorize } from "../../middlewares/auth";

const router = Router();

// Public routes
router.post(
  "/register",
  userValidation.register,
  validateRequest,
  UserController.register,
);
router.post(
  "/login",
  userValidation.login,
  validateRequest,
  UserController.login,
);
router.post("/refresh-token", UserController.refreshToken);

// Protected routes (require authentication)
// User profile routes
router.get("/profile", authenticate, UserController.getProfile);
router.put(
  "/profile",
  authenticate,
  userValidation.updateProfile,
  validateRequest,
  UserController.updateProfile,
);
router.put(
  "/change-password",
  authenticate,
  userValidation.changePassword,
  validateRequest,
  UserController.changePassword,
);

// Admin only routes
router.get("/", authenticate, authorize("admin"), UserController.getAllUsers);
router.put(
  "/:userId",
  authenticate,
  authorize("admin"),
  UserController.updateUserByAdmin,
);
router.delete(
  "/:userId",
  authenticate,
  authorize("admin"),
  UserController.deleteUser,
);

export default router;
