import { Request, Response } from "express";
import { validationResult } from "express-validator";
import PaymentService from "./payment.service";
import { IApiResponse } from "../../interfaces";
import { catchAsync } from "../../utils/errors";

export const createPayment = catchAsync(async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors.array(),
    });
  }

  const payment = await PaymentService.createPayment(req.body);

  const response: IApiResponse = {
    success: true,
    message: "Payment created successfully",
    data: payment,
  };

  res.status(201).json(response);
});

export const getPayment = catchAsync(async (req: Request, res: Response) => {
  const { paymentId } = req.params;
  const payment = await PaymentService.getPaymentById(paymentId);

  if (!payment) {
    return res.status(404).json({
      success: false,
      message: "Payment not found",
    });
  }

  const response: IApiResponse = {
    success: true,
    message: "Payment retrieved successfully",
    data: payment,
  };

  res.status(200).json(response);
});

export const getMyPayments = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user!.userId;
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;

  const result = await PaymentService.getPaymentsByCustomer(
    userId,
    page,
    limit,
  );

  const response: IApiResponse = {
    success: true,
    message: "Payments retrieved successfully",
    data: result.payments,
    meta: {
      page,
      limit,
      total: result.total,
      totalPages: result.totalPages,
    },
  };

  res.status(200).json(response);
});

export const getOrderPayments = catchAsync(
  async (req: Request, res: Response) => {
    const { orderId } = req.params;
    const payments = await PaymentService.getPaymentsByOrder(orderId);

    const response: IApiResponse = {
      success: true,
      message: "Order payments retrieved successfully",
      data: payments,
    };

    res.status(200).json(response);
  },
);

export const updatePaymentStatus = catchAsync(
  async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: errors.array(),
      });
    }

    const { paymentId } = req.params;
    const { status, transactionId } = req.body;

    const payment = await PaymentService.updatePaymentStatus(
      paymentId,
      status,
      transactionId,
    );

    const response: IApiResponse = {
      success: true,
      message: "Payment status updated successfully",
      data: payment,
    };

    res.status(200).json(response);
  },
);

export const getAllPayments = catchAsync(
  async (req: Request, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const status = req.query.status as string;
    const paymentMethod = req.query.paymentMethod as string;

    const result = await PaymentService.getAllPayments(
      page,
      limit,
      status,
      paymentMethod,
    );

    const response: IApiResponse = {
      success: true,
      message: "Payments retrieved successfully",
      data: result.payments,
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

export const processRefund = catchAsync(async (req: Request, res: Response) => {
  const { paymentId } = req.params;
  const payment = await PaymentService.processRefund(paymentId);

  const response: IApiResponse = {
    success: true,
    message: "Payment refunded successfully",
    data: payment,
  };

  res.status(200).json(response);
});

export const getPaymentStats = catchAsync(
  async (req: Request, res: Response) => {
    const stats = await PaymentService.getPaymentStats();

    const response: IApiResponse = {
      success: true,
      message: "Payment statistics retrieved successfully",
      data: stats,
    };

    res.status(200).json(response);
  },
);
