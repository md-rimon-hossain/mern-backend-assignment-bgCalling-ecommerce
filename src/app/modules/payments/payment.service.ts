import { IPayment } from "../../interfaces";
import Payment from "./payment.model";
import Order from "../orders/order.model";
import { AppError } from "../../utils/errors";

class PaymentService {
  async createPayment(paymentData: Partial<IPayment>): Promise<IPayment> {
    // Verify order exists
    const order = await Order.findById(paymentData.order);
    if (!order) {
      throw new AppError("Order not found", 404);
    }

    // Check if payment already exists for this order
    const existingPayment = await Payment.findOne({ order: paymentData.order });
    if (existingPayment) {
      throw new AppError("Payment already exists for this order", 400);
    }

    // Ensure amount matches order total
    if (paymentData.amount !== order.totalAmount) {
      throw new AppError("Payment amount does not match order total", 400);
    }

    const payment = new Payment({
      ...paymentData,
      customer: order.customer,
    });

    await payment.save();
    return payment;
  }

  async getPaymentById(paymentId: string): Promise<IPayment | null> {
    const payment =
      await Payment.findById(paymentId).populate("order customer");
    return payment;
  }

  async getPaymentsByCustomer(
    customerId: string,
    page = 1,
    limit = 10,
  ): Promise<{
    payments: IPayment[];
    total: number;
    totalPages: number;
  }> {
    const skip = (page - 1) * limit;

    const [payments, total] = await Promise.all([
      Payment.find({ customer: customerId })
        .populate("order")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Payment.countDocuments({ customer: customerId }),
    ]);

    return {
      payments,
      total,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getPaymentsByOrder(orderId: string): Promise<IPayment[]> {
    const payments = await Payment.find({ order: orderId }).sort({
      createdAt: -1,
    });
    return payments;
  }

  async updatePaymentStatus(
    paymentId: string,
    status: "pending" | "completed" | "failed" | "refunded",
    transactionId?: string,
  ): Promise<IPayment> {
    const payment = await Payment.findById(paymentId);
    if (!payment) {
      throw new AppError("Payment not found", 404);
    }

    payment.status = status;
    if (transactionId) {
      payment.transactionId = transactionId;
    }

    await payment.save();

    // Update order payment status if payment is completed
    if (status === "completed") {
      await Order.findByIdAndUpdate(payment.order, {
        paymentStatus: "paid",
      });
    } else if (status === "failed") {
      await Order.findByIdAndUpdate(payment.order, {
        paymentStatus: "failed",
      });
    } else if (status === "refunded") {
      await Order.findByIdAndUpdate(payment.order, {
        paymentStatus: "refunded",
      });
    }

    return payment;
  }

  async getAllPayments(
    page = 1,
    limit = 10,
    status?: string,
    paymentMethod?: string,
  ): Promise<{
    payments: IPayment[];
    total: number;
    totalPages: number;
  }> {
    const skip = (page - 1) * limit;
    const filter: Record<string, string> = {};

    if (status) {
      filter.status = status;
    }
    if (paymentMethod) {
      filter.paymentMethod = paymentMethod;
    }

    const [payments, total] = await Promise.all([
      Payment.find(filter)
        .populate("order customer")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Payment.countDocuments(filter),
    ]);

    return {
      payments,
      total,
      totalPages: Math.ceil(total / limit),
    };
  }

  async processRefund(paymentId: string): Promise<IPayment> {
    const payment = await Payment.findById(paymentId);
    if (!payment) {
      throw new AppError("Payment not found", 404);
    }

    if (payment.status !== "completed") {
      throw new AppError("Only completed payments can be refunded", 400);
    }

    payment.status = "refunded";
    await payment.save();

    // Update order status
    await Order.findByIdAndUpdate(payment.order, {
      paymentStatus: "refunded",
      status: "cancelled",
    });

    return payment;
  }

  async getPaymentStats(): Promise<{
    totalPayments: number;
    totalAmount: number;
    completedPayments: number;
    pendingPayments: number;
    failedPayments: number;
  }> {
    const [stats] = await Payment.aggregate([
      {
        $group: {
          _id: null,
          totalPayments: { $sum: 1 },
          totalAmount: { $sum: "$amount" },
          completedPayments: {
            $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] },
          },
          pendingPayments: {
            $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] },
          },
          failedPayments: {
            $sum: { $cond: [{ $eq: ["$status", "failed"] }, 1, 0] },
          },
        },
      },
    ]);

    return (
      stats || {
        totalPayments: 0,
        totalAmount: 0,
        completedPayments: 0,
        pendingPayments: 0,
        failedPayments: 0,
      }
    );
  }
}

export default new PaymentService();
