import { IReview } from "../../interfaces";
import Review from "./review.model";
import Product from "../products/product.model";
import Order from "../orders/order.model";
import { AppError } from "../../utils/errors";

class ReviewService {
  async createReview(reviewData: Partial<IReview>): Promise<IReview> {
    // Check if product exists
    const product = await Product.findById(reviewData.product);
    if (!product) {
      throw new AppError("Product not found", 404);
    }

    // Check if customer has purchased this product
    const order = await Order.findOne({
      customer: reviewData.customer,
      "items.product": reviewData.product,
      status: "delivered",
    });
    if (!order) {
      throw new AppError(
        "You can only review products you have purchased and received",
        400,
      );
    }

    // Check if customer has already reviewed this product
    const existingReview = await Review.findOne({
      product: reviewData.product,
      customer: reviewData.customer,
    });
    if (existingReview) {
      throw new AppError("You have already reviewed this product", 400);
    }

    const review = new Review(reviewData);
    await review.save();

    // Update product rating
    await this.updateProductRating(reviewData.product as string);

    return review.populate("customer", "name avatar");
  }

  async getReviewById(reviewId: string): Promise<IReview | null> {
    const review = await Review.findById(reviewId)
      .populate("customer", "name avatar")
      .populate("product", "name images");
    return review;
  }

  async getProductReviews(
    productId: string,
    page = 1,
    limit = 10,
    rating?: number,
  ): Promise<{
    reviews: IReview[];
    total: number;
    totalPages: number;
    averageRating: number;
    ratingDistribution: Record<number, number>;
  }> {
    const skip = (page - 1) * limit;
    const filter: Record<string, string | number | boolean> = {
      product: productId,
      isApproved: true,
    };

    if (rating) {
      filter.rating = rating;
    }

    const [reviews, total, stats] = await Promise.all([
      Review.find(filter)
        .populate("customer", "name avatar")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Review.countDocuments(filter),
      Review.aggregate([
        { $match: { product: productId, isApproved: true } },
        {
          $group: {
            _id: null,
            averageRating: { $avg: "$rating" },
            totalReviews: { $sum: 1 },
          },
        },
      ]),
    ]);

    // Get rating distribution
    const ratingDistribution = await Review.aggregate([
      { $match: { product: productId, isApproved: true } },
      {
        $group: {
          _id: "$rating",
          count: { $sum: 1 },
        },
      },
    ]);

    const distribution: Record<number, number> = {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0,
    };
    ratingDistribution.forEach((item) => {
      distribution[item._id] = item.count;
    });

    return {
      reviews,
      total,
      totalPages: Math.ceil(total / limit),
      averageRating: stats[0]?.averageRating || 0,
      ratingDistribution: distribution,
    };
  }

  async getCustomerReviews(
    customerId: string,
    page = 1,
    limit = 10,
  ): Promise<{
    reviews: IReview[];
    total: number;
    totalPages: number;
  }> {
    const skip = (page - 1) * limit;

    const [reviews, total] = await Promise.all([
      Review.find({ customer: customerId })
        .populate("product", "name images")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Review.countDocuments({ customer: customerId }),
    ]);

    return {
      reviews,
      total,
      totalPages: Math.ceil(total / limit),
    };
  }

  async updateReview(
    reviewId: string,
    customerId: string,
    updateData: Partial<IReview>,
  ): Promise<IReview> {
    const review = await Review.findById(reviewId);
    if (!review) {
      throw new AppError("Review not found", 404);
    }

    if (review.customer !== customerId) {
      throw new AppError("You can only update your own reviews", 403);
    }

    // Reset approval status if content is changed
    if (updateData.comment || updateData.rating) {
      updateData.isApproved = false;
    }

    Object.assign(review, updateData);
    await review.save();

    // Update product rating if rating changed
    if (updateData.rating) {
      await this.updateProductRating(review.product);
    }

    return review.populate("customer", "name avatar");
  }

  async deleteReview(
    reviewId: string,
    customerId: string,
    userRole: string,
  ): Promise<void> {
    const review = await Review.findById(reviewId);
    if (!review) {
      throw new AppError("Review not found", 404);
    }

    // Check permissions
    if (userRole === "customer" && review.customer !== customerId) {
      throw new AppError("You can only delete your own reviews", 403);
    }

    await Review.findByIdAndDelete(reviewId);

    // Update product rating
    await this.updateProductRating(review.product);
  }

  async approveReview(reviewId: string): Promise<IReview> {
    const review = await Review.findById(reviewId);
    if (!review) {
      throw new AppError("Review not found", 404);
    }

    review.isApproved = true;
    await review.save();

    // Update product rating
    await this.updateProductRating(review.product);

    return review.populate("customer", "name avatar");
  }

  async getPendingReviews(
    page = 1,
    limit = 10,
  ): Promise<{
    reviews: IReview[];
    total: number;
    totalPages: number;
  }> {
    const skip = (page - 1) * limit;

    const [reviews, total] = await Promise.all([
      Review.find({ isApproved: false })
        .populate("customer", "name avatar")
        .populate("product", "name images")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Review.countDocuments({ isApproved: false }),
    ]);

    return {
      reviews,
      total,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getAllReviews(
    page = 1,
    limit = 10,
    isApproved?: boolean,
    rating?: number,
  ): Promise<{
    reviews: IReview[];
    total: number;
    totalPages: number;
  }> {
    const skip = (page - 1) * limit;
    const filter: Record<string, string | number | boolean> = {};

    if (typeof isApproved === "boolean") {
      filter.isApproved = isApproved;
    }
    if (rating) {
      filter.rating = rating;
    }

    const [reviews, total] = await Promise.all([
      Review.find(filter)
        .populate("customer", "name avatar")
        .populate("product", "name images")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Review.countDocuments(filter),
    ]);

    return {
      reviews,
      total,
      totalPages: Math.ceil(total / limit),
    };
  }

  private async updateProductRating(productId: string): Promise<void> {
    const stats = await Review.aggregate([
      { $match: { product: productId, isApproved: true } },
      {
        $group: {
          _id: null,
          averageRating: { $avg: "$rating" },
          totalReviews: { $sum: 1 },
        },
      },
    ]);

    const averageRating = stats[0]?.averageRating || 0;
    const totalReviews = stats[0]?.totalReviews || 0;

    await Product.findByIdAndUpdate(productId, {
      averageRating: Math.round(averageRating * 10) / 10, // Round to 1 decimal
      totalReviews,
    });
  }
}

export default new ReviewService();
