import { Request, Response } from "express";
import { validationResult } from "express-validator";
import OrderService from "./order.service";
import { IApiResponse } from "../../interfaces";
import { catchAsync } from "../../utils/errors";

export const createOrder = catchAsync(async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors.array(),
    });
  }

  const customerId = req.user!.userId;
  const { shippingAddress } = req.body;

  const order = await OrderService.createOrder(customerId, shippingAddress);

  const response: IApiResponse = {
    success: true,
    message: "Order created successfully",
    data: order,
  };

  res.status(201).json(response);
});

export const getOrder = catchAsync(async (req: Request, res: Response) => {
  const { orderId } = req.params;
  const order = await OrderService.getOrderById(orderId);

  if (!order) {
    return res.status(404).json({
      success: false,
      message: "Order not found",
    });
  }

  // Check access permissions
  const { role, userId } = req.user!;
  if (role === "customer" && order.customer !== userId) {
    return res.status(403).json({
      success: false,
      message: "Access denied",
    });
  }

  if (role === "vendor") {
    const hasVendorProducts = order.items.some(
      (item) => item.vendor === userId,
    );
    if (!hasVendorProducts) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }
  }

  const response: IApiResponse = {
    success: true,
    message: "Order retrieved successfully",
    data: order,
  };

  res.status(200).json(response);
});

export const getMyOrders = catchAsync(async (req: Request, res: Response) => {
  const customerId = req.user!.userId;
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;

  const result = await OrderService.getOrdersByCustomer(
    customerId,
    page,
    limit,
  );

  const response: IApiResponse = {
    success: true,
    message: "Orders retrieved successfully",
    data: result.orders,
    meta: {
      page,
      limit,
      total: result.total,
      totalPages: result.totalPages,
    },
  };

  res.status(200).json(response);
});

export const getVendorOrders = catchAsync(
  async (req: Request, res: Response) => {
    const vendorId = req.user!.userId;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;

    const result = await OrderService.getOrdersByVendor(vendorId, page, limit);

    const response: IApiResponse = {
      success: true,
      message: "Vendor orders retrieved successfully",
      data: result.orders,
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

export const updateOrderStatus = catchAsync(
  async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: errors.array(),
      });
    }

    const { orderId } = req.params;
    const { status } = req.body;
    const { role, userId } = req.user!;

    const order = await OrderService.updateOrderStatus(
      orderId,
      status,
      role,
      userId,
    );

    const response: IApiResponse = {
      success: true,
      message: "Order status updated successfully",
      data: order,
    };

    res.status(200).json(response);
  },
);

export const getAllOrders = catchAsync(async (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const status = req.query.status as string;
  const customerId = req.query.customerId as string;

  const result = await OrderService.getAllOrders(
    page,
    limit,
    status,
    customerId,
  );

  const response: IApiResponse = {
    success: true,
    message: "Orders retrieved successfully",
    data: result.orders,
    meta: {
      page,
      limit,
      total: result.total,
      totalPages: result.totalPages,
    },
  };

  res.status(200).json(response);
});

export const cancelOrder = catchAsync(async (req: Request, res: Response) => {
  const { orderId } = req.params;
  const { role, userId } = req.user!;

  const order = await OrderService.cancelOrder(orderId, role, userId);

  const response: IApiResponse = {
    success: true,
    message: "Order cancelled successfully",
    data: order,
  };

  res.status(200).json(response);
});

export const getOrderStats = catchAsync(async (req: Request, res: Response) => {
  const stats = await OrderService.getOrderStats();

  const response: IApiResponse = {
    success: true,
    message: "Order statistics retrieved successfully",
    data: stats,
  };

  res.status(200).json(response);
});
