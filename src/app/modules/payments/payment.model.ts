import mongoose, { Schema, Model } from "mongoose";
import { IPayment } from "../../interfaces";

const paymentSchema = new Schema<IPayment>(
  {
    order: {
      type: String,
      required: [true, "Order ID is required"],
    },
    customer: {
      type: String,
      required: [true, "Customer ID is required"],
    },
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: [0, "Amount cannot be negative"],
    },
    paymentMethod: {
      type: String,
      enum: ["card", "bank_transfer", "digital_wallet", "cash_on_delivery"],
      required: [true, "Payment method is required"],
    },
    status: {
      type: String,
      enum: ["pending", "completed", "failed", "refunded"],
      default: "pending",
    },
    transactionId: {
      type: String,
      trim: true,
    },
    paymentDetails: {
      type: Map,
      of: mongoose.Schema.Types.Mixed,
    },
  },
  {
    timestamps: true,
  },
);

// Indexes
paymentSchema.index({ order: 1 });
paymentSchema.index({ customer: 1 });
paymentSchema.index({ status: 1 });
paymentSchema.index({ transactionId: 1 });

const Payment: Model<IPayment> = mongoose.model<IPayment>(
  "Payment",
  paymentSchema,
);

export default Payment;
