import mongoose, { Schema, Model } from "mongoose";
import { IReview } from "../../interfaces";

const reviewSchema = new Schema<IReview>(
  {
    product: {
      type: String,
      required: [true, "Product ID is required"],
    },
    customer: {
      type: String,
      required: [true, "Customer ID is required"],
    },
    rating: {
      type: Number,
      required: [true, "Rating is required"],
      min: [1, "Rating must be at least 1"],
      max: [5, "Rating cannot be more than 5"],
    },
    comment: {
      type: String,
      trim: true,
      maxlength: [1000, "Comment cannot be more than 1000 characters"],
    },
    images: {
      type: [String],
      default: [],
    },
    isApproved: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

// Indexes
reviewSchema.index({ product: 1 });
reviewSchema.index({ customer: 1 });
reviewSchema.index({ rating: 1 });
reviewSchema.index({ isApproved: 1 });

// Compound index to ensure one review per customer per product
reviewSchema.index({ product: 1, customer: 1 }, { unique: true });

const Review: Model<IReview> = mongoose.model<IReview>("Review", reviewSchema);

export default Review;
