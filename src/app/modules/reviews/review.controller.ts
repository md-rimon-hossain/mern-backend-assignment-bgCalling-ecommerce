import { Request, Response } from "express";
import { validationResult } from "express-validator";
import ReviewService from "./review.service";
import { IApiResponse } from "../../interfaces";
import { catchAsync } from "../../utils/errors";

export const createReview = catchAsync(async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors.array(),
    });
  }

  const customerId = req.user!.userId;
  const reviewData = { ...req.body, customer: customerId };

  const review = await ReviewService.createReview(reviewData);

  const response: IApiResponse = {
    success: true,
    message: "Review created successfully",
    data: review,
  };

  res.status(201).json(response);
});

export const getReview = catchAsync(async (req: Request, res: Response) => {
  const { reviewId } = req.params;
  const review = await ReviewService.getReviewById(reviewId);

  if (!review) {
    return res.status(404).json({
      success: false,
      message: "Review not found",
    });
  }

  const response: IApiResponse = {
    success: true,
    message: "Review retrieved successfully",
    data: review,
  };

  res.status(200).json(response);
});

export const getProductReviews = catchAsync(
  async (req: Request, res: Response) => {
    const { productId } = req.params;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const rating = req.query.rating
      ? parseInt(req.query.rating as string)
      : undefined;

    const result = await ReviewService.getProductReviews(
      productId,
      page,
      limit,
      rating,
    );

    const response: IApiResponse = {
      success: true,
      message: "Product reviews retrieved successfully",
      data: {
        reviews: result.reviews,
        averageRating: result.averageRating,
        ratingDistribution: result.ratingDistribution,
      },
      meta: {
        page,
        limit,
        total: result.total,
        totalPages: result.totalPages,
      },
    };

    res.status(200).json(response);
  },
);

export const getMyReviews = catchAsync(async (req: Request, res: Response) => {
  const customerId = req.user!.userId;
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;

  const result = await ReviewService.getCustomerReviews(
    customerId,
    page,
    limit,
  );

  const response: IApiResponse = {
    success: true,
    message: "Reviews retrieved successfully",
    data: result.reviews,
    meta: {
      page,
      limit,
      total: result.total,
      totalPages: result.totalPages,
    },
  };

  res.status(200).json(response);
});

export const updateReview = catchAsync(async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors.array(),
    });
  }

  const { reviewId } = req.params;
  const customerId = req.user!.userId;

  const review = await ReviewService.updateReview(
    reviewId,
    customerId,
    req.body,
  );

  const response: IApiResponse = {
    success: true,
    message: "Review updated successfully",
    data: review,
  };

  res.status(200).json(response);
});

export const deleteReview = catchAsync(async (req: Request, res: Response) => {
  const { reviewId } = req.params;
  const customerId = req.user!.userId;
  const userRole = req.user!.role;

  await ReviewService.deleteReview(reviewId, customerId, userRole);

  const response: IApiResponse = {
    success: true,
    message: "Review deleted successfully",
  };

  res.status(200).json(response);
});

export const approveReview = catchAsync(async (req: Request, res: Response) => {
  const { reviewId } = req.params;
  const review = await ReviewService.approveReview(reviewId);

  const response: IApiResponse = {
    success: true,
    message: "Review approved successfully",
    data: review,
  };

  res.status(200).json(response);
});

export const getPendingReviews = catchAsync(
  async (req: Request, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;

    const result = await ReviewService.getPendingReviews(page, limit);

    const response: IApiResponse = {
      success: true,
      message: "Pending reviews retrieved successfully",
      data: result.reviews,
      meta: {
        page,
        limit,
        total: result.total,
        totalPages: result.totalPages,
      },
    };

    res.status(200).json(response);
  },
);

export const getAllReviews = catchAsync(async (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const isApproved = req.query.isApproved
    ? req.query.isApproved === "true"
    : undefined;
  const rating = req.query.rating
    ? parseInt(req.query.rating as string)
    : undefined;

  const result = await ReviewService.getAllReviews(
    page,
    limit,
    isApproved,
    rating,
  );

  const response: IApiResponse = {
    success: true,
    message: "Reviews retrieved successfully",
    data: result.reviews,
    meta: {
      page,
      limit,
      total: result.total,
      totalPages: result.totalPages,
    },
  };

  res.status(200).json(response);
});
