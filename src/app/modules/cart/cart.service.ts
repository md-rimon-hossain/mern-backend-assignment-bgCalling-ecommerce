import Cart from "./cart.model";
import Product from "../products/product.model";
import { ICart, ICartItem } from "../../interfaces";
import { AppError, errorTypes } from "../../utils/errors";

export class CartService {
  // Get user's cart
  static async getUserCart(userId: string): Promise<ICart> {
    let cart = await Cart.findOne({ user: userId }).populate({
      path: "items.product",
      select: "name price discountPrice images stock isActive",
      populate: {
        path: "vendor",
        select: "name",
      },
    });

    if (!cart) {
      cart = await Cart.create({ user: userId, items: [], totalAmount: 0 });
    }

    return cart;
  }

  // Add item to cart
  static async addItemToCart(
    userId: string,
    productId: string,
    quantity: number,
  ): Promise<ICart> {
    // Verify product exists and is active
    const product = await Product.findById(productId);
    if (!product) {
      throw new AppError("Product not found", errorTypes.NOT_FOUND);
    }

    if (!product.isActive) {
      throw new AppError(
        "Product is not available",
        errorTypes.VALIDATION_ERROR,
      );
    }

    if (product.stock < quantity) {
      throw new AppError(
        "Insufficient stock available",
        errorTypes.VALIDATION_ERROR,
      );
    }

    // Get effective price (considering discount)
    const effectivePrice =
      product.discountPrice && product.discountPrice > 0
        ? product.discountPrice
        : product.price;

    let cart = await Cart.findOne({ user: userId });

    if (!cart) {
      // Create new cart
      cart = new Cart({
        user: userId,
        items: [
          {
            product: productId,
            quantity,
            price: effectivePrice,
          },
        ],
      });
    } else {
      // Check if item already exists in cart
      const existingItemIndex = cart.items.findIndex(
        (item) => item.product.toString() === productId,
      );

      if (existingItemIndex > -1) {
        // Update existing item
        const newQuantity = cart.items[existingItemIndex].quantity + quantity;

        if (newQuantity > product.stock) {
          throw new AppError(
            "Cannot add more items than available stock",
            errorTypes.VALIDATION_ERROR,
          );
        }

        cart.items[existingItemIndex].quantity = newQuantity;
        cart.items[existingItemIndex].price = effectivePrice; // Update price in case it changed
      } else {
        // Add new item
        cart.items.push({
          product: productId,
          quantity,
          price: effectivePrice,
        });
      }
    }

    await cart.save();

    return (await Cart.findById(cart._id).populate({
      path: "items.product",
      select: "name price discountPrice images stock isActive",
      populate: {
        path: "vendor",
        select: "name",
      },
    })) as ICart;
  }

  // Update item quantity in cart
  static async updateItemQuantity(
    userId: string,
    productId: string,
    quantity: number,
  ): Promise<ICart> {
    const cart = await Cart.findOne({ user: userId });
    if (!cart) {
      throw new AppError("Cart not found", errorTypes.NOT_FOUND);
    }

    const itemIndex = cart.items.findIndex(
      (item) => item.product.toString() === productId,
    );

    if (itemIndex === -1) {
      throw new AppError("Item not found in cart", errorTypes.NOT_FOUND);
    }

    // Verify product stock
    const product = await Product.findById(productId);
    if (!product) {
      throw new AppError("Product not found", errorTypes.NOT_FOUND);
    }

    if (quantity > product.stock) {
      throw new AppError(
        "Cannot add more items than available stock",
        errorTypes.VALIDATION_ERROR,
      );
    }

    cart.items[itemIndex].quantity = quantity;

    // Update price in case it changed
    const effectivePrice =
      product.discountPrice && product.discountPrice > 0
        ? product.discountPrice
        : product.price;
    cart.items[itemIndex].price = effectivePrice;

    await cart.save();

    return (await Cart.findById(cart._id).populate({
      path: "items.product",
      select: "name price discountPrice images stock isActive",
      populate: {
        path: "vendor",
        select: "name",
      },
    })) as ICart;
  }

  // Remove item from cart
  static async removeItemFromCart(
    userId: string,
    productId: string,
  ): Promise<ICart> {
    const cart = await Cart.findOne({ user: userId });
    if (!cart) {
      throw new AppError("Cart not found", errorTypes.NOT_FOUND);
    }

    const itemIndex = cart.items.findIndex(
      (item) => item.product.toString() === productId,
    );

    if (itemIndex === -1) {
      throw new AppError("Item not found in cart", errorTypes.NOT_FOUND);
    }

    cart.items.splice(itemIndex, 1);
    await cart.save();

    return (await Cart.findById(cart._id).populate({
      path: "items.product",
      select: "name price discountPrice images stock isActive",
      populate: {
        path: "vendor",
        select: "name",
      },
    })) as ICart;
  }

  // Clear entire cart
  static async clearCart(userId: string): Promise<ICart> {
    const cart = await Cart.findOne({ user: userId });
    if (!cart) {
      throw new AppError("Cart not found", errorTypes.NOT_FOUND);
    }

    cart.items = [];
    await cart.save();

    return cart;
  }

  // Get cart summary
  static async getCartSummary(userId: string): Promise<{
    totalItems: number;
    totalAmount: number;
    itemCount: number;
  }> {
    const cart = await Cart.findOne({ user: userId });

    if (!cart || cart.items.length === 0) {
      return {
        totalItems: 0,
        totalAmount: 0,
        itemCount: 0,
      };
    }

    const totalItems = cart.items.reduce(
      (total, item) => total + item.quantity,
      0,
    );
    const totalAmount = cart.items.reduce(
      (total, item) => total + item.price * item.quantity,
      0,
    );

    return {
      totalItems,
      totalAmount,
      itemCount: cart.items.length,
    };
  }

  // Validate cart items (check availability and prices)
  static async validateCartItems(userId: string): Promise<{
    isValid: boolean;
    issues: string[];
    cart: ICart;
  }> {
    const cart = await Cart.findOne({ user: userId }).populate("items.product");
    if (!cart) {
      throw new AppError("Cart not found", errorTypes.NOT_FOUND);
    }

    const issues: string[] = [];
    const validItems: ICartItem[] = [];

    for (const item of cart.items) {
      const product = await Product.findById(item.product);

      if (!product) {
        issues.push(`Product ${item.product} no longer exists`);
        continue;
      }

      if (!product.isActive) {
        issues.push(`Product "${product.name}" is no longer available`);
        continue;
      }

      if (product.stock < item.quantity) {
        issues.push(
          `Product "${product.name}" only has ${product.stock} items in stock, but you have ${item.quantity} in cart`,
        );
        // Adjust quantity to available stock
        item.quantity = product.stock;
      }

      // Update price if it changed
      const effectivePrice =
        product.discountPrice && product.discountPrice > 0
          ? product.discountPrice
          : product.price;

      if (item.price !== effectivePrice) {
        issues.push(
          `Price for "${product.name}" has changed from $${item.price} to $${effectivePrice}`,
        );
        item.price = effectivePrice;
      }

      if (product.stock > 0) {
        validItems.push(item);
      }
    }

    // Update cart with valid items
    cart.items = validItems;
    await cart.save();

    return {
      isValid: issues.length === 0,
      issues,
      cart,
    };
  }
}
