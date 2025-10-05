import { Router } from "express";
import { CartController } from "./cart.controller";
import { cartValidation } from "./cart.validation";
import { validateRequest } from "../../middlewares/validation";
import { authenticate, authorize } from "../../middlewares/auth";

const router = Router();

// All cart routes require authentication
router.use(authenticate);

// Customer only routes
router.use(authorize("customer"));

// Cart routes
router.get("/", CartController.getCart);
router.get("/summary", CartController.getCartSummary);
router.get("/validate", CartController.validateCart);
router.post(
  "/items",
  cartValidation.addItem,
  validateRequest,
  CartController.addItemToCart,
);
router.put(
  "/items/:productId",
  cartValidation.updateItem,
  validateRequest,
  CartController.updateItemQuantity,
);
router.delete("/items/:productId", CartController.removeItemFromCart);
router.delete("/clear", CartController.clearCart);

export default router;
