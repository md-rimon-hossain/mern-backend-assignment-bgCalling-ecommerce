import { Request, Response } from "express";
import { CartService } from "./cart.service";
import { catchAsync } from "../../utils/errors";
import { IApiResponse } from "../../interfaces";

export class CartController {
  // Get user's cart
  static getCart = catchAsync(async (req: Request, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User not authenticated",
      });
    }

    const result = await CartService.getUserCart(userId);

    const response: IApiResponse = {
      success: true,
      message: "Cart retrieved successfully",
      data: result,
    };

    res.status(200).json(response);
  });

  // Add item to cart
  static addItemToCart = catchAsync(async (req: Request, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User not authenticated",
      });
    }

    const { productId, quantity } = req.body;
    const result = await CartService.addItemToCart(userId, productId, quantity);

    const response: IApiResponse = {
      success: true,
      message: "Item added to cart successfully",
      data: result,
    };

    res.status(200).json(response);
  });

  // Update item quantity
  static updateItemQuantity = catchAsync(
    async (req: Request, res: Response) => {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: "User not authenticated",
        });
      }

      const { productId } = req.params;
      const { quantity } = req.body;

      const result = await CartService.updateItemQuantity(
        userId,
        productId,
        quantity,
      );

      const response: IApiResponse = {
        success: true,
        message: "Cart item updated successfully",
        data: result,
      };

      res.status(200).json(response);
    },
  );

  // Remove item from cart
  static removeItemFromCart = catchAsync(
    async (req: Request, res: Response) => {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: "User not authenticated",
        });
      }

      const { productId } = req.params;
      const result = await CartService.removeItemFromCart(userId, productId);

      const response: IApiResponse = {
        success: true,
        message: "Item removed from cart successfully",
        data: result,
      };

      res.status(200).json(response);
    },
  );

  // Clear cart
  static clearCart = catchAsync(async (req: Request, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User not authenticated",
      });
    }

    const result = await CartService.clearCart(userId);

    const response: IApiResponse = {
      success: true,
      message: "Cart cleared successfully",
      data: result,
    };

    res.status(200).json(response);
  });

  // Get cart summary
  static getCartSummary = catchAsync(async (req: Request, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User not authenticated",
      });
    }

    const result = await CartService.getCartSummary(userId);

    const response: IApiResponse = {
      success: true,
      message: "Cart summary retrieved successfully",
      data: result,
    };

    res.status(200).json(response);
  });

  // Validate cart items
  static validateCart = catchAsync(async (req: Request, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User not authenticated",
      });
    }

    const result = await CartService.validateCartItems(userId);

    const response: IApiResponse = {
      success: true,
      message: result.isValid ? "Cart is valid" : "Cart has some issues",
      data: {
        isValid: result.isValid,
        issues: result.issues,
        cart: result.cart,
      },
    };

    res.status(200).json(response);
  });
}
