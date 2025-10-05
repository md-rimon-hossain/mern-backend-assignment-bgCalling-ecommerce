import mongoose, { Schema, Model } from "mongoose";
import { INotification } from "../../interfaces";

const notificationSchema = new Schema<INotification>(
  {
    recipient: {
      type: String,
      required: [true, "Recipient ID is required"],
    },
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: [200, "Title cannot be more than 200 characters"],
    },
    message: {
      type: String,
      required: [true, "Message is required"],
      trim: true,
      maxlength: [1000, "Message cannot be more than 1000 characters"],
    },
    type: {
      type: String,
      enum: ["order", "payment", "product", "general"],
      required: [true, "Type is required"],
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    data: {
      type: Map,
      of: mongoose.Schema.Types.Mixed,
    },
  },
  {
    timestamps: true,
  },
);

// Indexes
notificationSchema.index({ recipient: 1 });
notificationSchema.index({ isRead: 1 });
notificationSchema.index({ type: 1 });
notificationSchema.index({ createdAt: -1 });

const Notification: Model<INotification> = mongoose.model<INotification>(
  "Notification",
  notificationSchema,
);

export default Notification;
