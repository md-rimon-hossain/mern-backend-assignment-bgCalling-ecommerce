import { IOrder, IOrderItem } from "../../interfaces";
import Order from "./order.model";
import Cart from "../cart/cart.model";
import Product from "../products/product.model";
import { AppError } from "../../utils/errors";

class OrderService {
  async createOrder(
    customerId: string,
    shippingAddress: IOrder["shippingAddress"],
  ): Promise<IOrder> {
    // Get customer's cart
    const cart = await Cart.findOne({ user: customerId }).populate(
      "items.product",
    );
    if (!cart || cart.items.length === 0) {
      throw new AppError("Cart is empty", 400);
    }

    // Verify product availability and get vendors
    const orderItems: IOrderItem[] = [];
    let totalAmount = 0;

    for (const cartItem of cart.items) {
      const product = await Product.findById(cartItem.product);
      if (!product) {
        throw new AppError(`Product ${cartItem.product} not found`, 404);
      }

      if (!product.isActive) {
        throw new AppError(`Product ${product.name} is not available`, 400);
      }

      if (product.stock < cartItem.quantity) {
        throw new AppError(`Insufficient stock for ${product.name}`, 400);
      }

      const itemTotal = cartItem.quantity * product.price;
      totalAmount += itemTotal;

      orderItems.push({
        product: cartItem.product,
        quantity: cartItem.quantity,
        price: product.price,
        vendor: product.vendor,
      });
    }

    // Generate order number
    const orderCount = await Order.countDocuments();
    const orderNumber = `ORD${String(orderCount + 1).padStart(6, "0")}`;

    // Create order
    const order = new Order({
      orderNumber,
      customer: customerId,
      items: orderItems,
      totalAmount,
      shippingAddress,
    });

    await order.save();

    // Update product stock
    for (const item of orderItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity },
      });
    }

    // Clear customer's cart
    await Cart.findOneAndUpdate(
      { user: customerId },
      { $set: { items: [], totalAmount: 0 } },
    );

    return order.populate("items.product customer");
  }

  async getOrderById(orderId: string): Promise<IOrder | null> {
    const order = await Order.findById(orderId)
      .populate("items.product customer")
      .populate("items.vendor", "name email");
    return order;
  }

  async getOrdersByCustomer(
    customerId: string,
    page = 1,
    limit = 10,
  ): Promise<{
    orders: IOrder[];
    total: number;
    totalPages: number;
  }> {
    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      Order.find({ customer: customerId })
        .populate("items.product")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Order.countDocuments({ customer: customerId }),
    ]);

    return {
      orders,
      total,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getOrdersByVendor(
    vendorId: string,
    page = 1,
    limit = 10,
  ): Promise<{
    orders: IOrder[];
    total: number;
    totalPages: number;
  }> {
    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      Order.find({ "items.vendor": vendorId })
        .populate("items.product customer")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Order.countDocuments({ "items.vendor": vendorId }),
    ]);

    return {
      orders,
      total,
      totalPages: Math.ceil(total / limit),
    };
  }

  async updateOrderStatus(
    orderId: string,
    status: IOrder["status"],
    userRole: string,
    userId?: string,
  ): Promise<IOrder> {
    const order = await Order.findById(orderId);
    if (!order) {
      throw new AppError("Order not found", 404);
    }

    // Validate status transition
    const validTransitions: Record<string, string[]> = {
      pending: ["confirmed", "cancelled"],
      confirmed: ["processing", "cancelled"],
      processing: ["shipped", "cancelled"],
      shipped: ["delivered"],
      delivered: [],
      cancelled: [],
    };

    if (!validTransitions[order.status].includes(status)) {
      throw new AppError(
        `Cannot change status from ${order.status} to ${status}`,
        400,
      );
    }

    // Check permissions
    if (userRole === "vendor") {
      // Vendors can only update orders that contain their products
      const hasVendorProducts = order.items.some(
        (item) => item.vendor === userId,
      );
      if (!hasVendorProducts) {
        throw new AppError(
          "You can only update orders containing your products",
          403,
        );
      }
    }

    order.status = status;
    await order.save();

    return order.populate("items.product customer");
  }

  async getAllOrders(
    page = 1,
    limit = 10,
    status?: string,
    customerId?: string,
  ): Promise<{
    orders: IOrder[];
    total: number;
    totalPages: number;
  }> {
    const skip = (page - 1) * limit;
    const filter: Record<string, string> = {};

    if (status) {
      filter.status = status;
    }
    if (customerId) {
      filter.customer = customerId;
    }

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .populate("items.product customer")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Order.countDocuments(filter),
    ]);

    return {
      orders,
      total,
      totalPages: Math.ceil(total / limit),
    };
  }

  async cancelOrder(
    orderId: string,
    userRole: string,
    userId: string,
  ): Promise<IOrder> {
    const order = await Order.findById(orderId);
    if (!order) {
      throw new AppError("Order not found", 404);
    }

    // Only allow cancellation for pending or confirmed orders
    if (!["pending", "confirmed"].includes(order.status)) {
      throw new AppError("Order cannot be cancelled", 400);
    }

    // Check permissions
    if (userRole === "customer" && order.customer !== userId) {
      throw new AppError("You can only cancel your own orders", 403);
    }

    if (userRole === "vendor") {
      const hasVendorProducts = order.items.some(
        (item) => item.vendor === userId,
      );
      if (!hasVendorProducts) {
        throw new AppError(
          "You can only cancel orders containing your products",
          403,
        );
      }
    }

    order.status = "cancelled";
    await order.save();

    // Restore product stock
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity },
      });
    }

    return order.populate("items.product customer");
  }

  async getOrderStats(): Promise<{
    totalOrders: number;
    totalRevenue: number;
    pendingOrders: number;
    confirmedOrders: number;
    shippedOrders: number;
    deliveredOrders: number;
    cancelledOrders: number;
  }> {
    const [stats] = await Order.aggregate([
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalRevenue: {
            $sum: {
              $cond: [{ $ne: ["$status", "cancelled"] }, "$totalAmount", 0],
            },
          },
          pendingOrders: {
            $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] },
          },
          confirmedOrders: {
            $sum: { $cond: [{ $eq: ["$status", "confirmed"] }, 1, 0] },
          },
          shippedOrders: {
            $sum: { $cond: [{ $eq: ["$status", "shipped"] }, 1, 0] },
          },
          deliveredOrders: {
            $sum: { $cond: [{ $eq: ["$status", "delivered"] }, 1, 0] },
          },
          cancelledOrders: {
            $sum: { $cond: [{ $eq: ["$status", "cancelled"] }, 1, 0] },
          },
        },
      },
    ]);

    return (
      stats || {
        totalOrders: 0,
        totalRevenue: 0,
        pendingOrders: 0,
        confirmedOrders: 0,
        shippedOrders: 0,
        deliveredOrders: 0,
        cancelledOrders: 0,
      }
    );
  }
}

export default new OrderService();
