import { INotification } from "../../interfaces";
import Notification from "./notification.model";
import { AppError } from "../../utils/errors";

class NotificationService {
  async createNotification(
    notificationData: Partial<INotification>,
  ): Promise<INotification> {
    const notification = new Notification(notificationData);
    await notification.save();
    return notification;
  }

  async getUserNotifications(
    userId: string,
    page = 1,
    limit = 10,
    isRead?: boolean,
  ): Promise<{
    notifications: INotification[];
    total: number;
    totalPages: number;
    unreadCount: number;
  }> {
    const skip = (page - 1) * limit;
    const filter: Record<string, string | boolean> = { recipient: userId };

    if (typeof isRead === "boolean") {
      filter.isRead = isRead;
    }

    const [notifications, total, unreadCount] = await Promise.all([
      Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Notification.countDocuments(filter),
      Notification.countDocuments({ recipient: userId, isRead: false }),
    ]);

    return {
      notifications,
      total,
      totalPages: Math.ceil(total / limit),
      unreadCount,
    };
  }

  async getNotificationById(
    notificationId: string,
  ): Promise<INotification | null> {
    const notification = await Notification.findById(notificationId);
    return notification;
  }

  async markAsRead(
    notificationId: string,
    userId: string,
  ): Promise<INotification> {
    const notification = await Notification.findById(notificationId);
    if (!notification) {
      throw new AppError("Notification not found", 404);
    }

    if (notification.recipient !== userId) {
      throw new AppError("Access denied", 403);
    }

    notification.isRead = true;
    await notification.save();
    return notification;
  }

  async markAllAsRead(userId: string): Promise<{ modifiedCount: number }> {
    const result = await Notification.updateMany(
      { recipient: userId, isRead: false },
      { $set: { isRead: true } },
    );

    return { modifiedCount: result.modifiedCount };
  }

  async deleteNotification(
    notificationId: string,
    userId: string,
  ): Promise<void> {
    const notification = await Notification.findById(notificationId);
    if (!notification) {
      throw new AppError("Notification not found", 404);
    }

    if (notification.recipient !== userId) {
      throw new AppError("Access denied", 403);
    }

    await Notification.findByIdAndDelete(notificationId);
  }

  async deleteAllNotifications(
    userId: string,
  ): Promise<{ deletedCount: number }> {
    const result = await Notification.deleteMany({ recipient: userId });
    return { deletedCount: result.deletedCount };
  }

  async getAllNotifications(
    page = 1,
    limit = 10,
    type?: string,
    isRead?: boolean,
  ): Promise<{
    notifications: INotification[];
    total: number;
    totalPages: number;
  }> {
    const skip = (page - 1) * limit;
    const filter: Record<string, string | boolean> = {};

    if (type) {
      filter.type = type;
    }
    if (typeof isRead === "boolean") {
      filter.isRead = isRead;
    }

    const [notifications, total] = await Promise.all([
      Notification.find(filter)
        .populate("recipient", "name email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Notification.countDocuments(filter),
    ]);

    return {
      notifications,
      total,
      totalPages: Math.ceil(total / limit),
    };
  }

  // Helper methods for sending notifications
  async sendOrderNotification(
    userId: string,
    orderId: string,
    orderNumber: string,
    type:
      | "order_confirmed"
      | "order_shipped"
      | "order_delivered"
      | "order_cancelled",
  ): Promise<INotification> {
    const titles = {
      order_confirmed: "Order Confirmed",
      order_shipped: "Order Shipped",
      order_delivered: "Order Delivered",
      order_cancelled: "Order Cancelled",
    };

    const messages = {
      order_confirmed: `Your order ${orderNumber} has been confirmed and is being processed.`,
      order_shipped: `Great news! Your order ${orderNumber} has been shipped and is on its way.`,
      order_delivered: `Your order ${orderNumber} has been delivered successfully.`,
      order_cancelled: `Your order ${orderNumber} has been cancelled.`,
    };

    return this.createNotification({
      recipient: userId,
      title: titles[type],
      message: messages[type],
      type: "order",
      data: { orderId, orderNumber },
    });
  }

  async sendPaymentNotification(
    userId: string,
    orderId: string,
    amount: number,
    status: "completed" | "failed" | "refunded",
  ): Promise<INotification> {
    const titles = {
      completed: "Payment Successful",
      failed: "Payment Failed",
      refunded: "Payment Refunded",
    };

    const messages = {
      completed: `Your payment of $${amount} has been processed successfully.`,
      failed: `Your payment of $${amount} could not be processed. Please try again.`,
      refunded: `Your payment of $${amount} has been refunded.`,
    };

    return this.createNotification({
      recipient: userId,
      title: titles[status],
      message: messages[status],
      type: "payment",
      data: { orderId, amount, status },
    });
  }

  async sendProductNotification(
    userId: string,
    productId: string,
    productName: string,
    type: "back_in_stock" | "price_drop",
  ): Promise<INotification> {
    const titles = {
      back_in_stock: "Product Back in Stock",
      price_drop: "Price Drop Alert",
    };

    const messages = {
      back_in_stock: `Good news! ${productName} is back in stock.`,
      price_drop: `The price of ${productName} has dropped!`,
    };

    return this.createNotification({
      recipient: userId,
      title: titles[type],
      message: messages[type],
      type: "product",
      data: { productId, productName },
    });
  }

  async sendGeneralNotification(
    userId: string,
    title: string,
    message: string,
    data?: Record<string, string | number | boolean>,
  ): Promise<INotification> {
    return this.createNotification({
      recipient: userId,
      title,
      message,
      type: "general",
      data,
    });
  }

  async getNotificationStats(): Promise<{
    totalNotifications: number;
    unreadNotifications: number;
    notificationsByType: Record<string, number>;
  }> {
    const [totalStats, typeStats] = await Promise.all([
      Notification.aggregate([
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            unread: { $sum: { $cond: [{ $eq: ["$isRead", false] }, 1, 0] } },
          },
        },
      ]),
      Notification.aggregate([
        {
          $group: {
            _id: "$type",
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    const notificationsByType: Record<string, number> = {};
    typeStats.forEach((item) => {
      notificationsByType[item._id] = item.count;
    });

    return {
      totalNotifications: totalStats[0]?.total || 0,
      unreadNotifications: totalStats[0]?.unread || 0,
      notificationsByType,
    };
  }
}

export default new NotificationService();
