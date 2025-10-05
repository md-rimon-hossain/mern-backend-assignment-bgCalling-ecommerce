import { Request, Response } from "express";
import { validationResult } from "express-validator";
import NotificationService from "./notification.service";
import { IApiResponse } from "../../interfaces";
import { catchAsync } from "../../utils/errors";

export const createNotification = catchAsync(
  async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: errors.array(),
      });
    }

    const notification = await NotificationService.createNotification(req.body);

    const response: IApiResponse = {
      success: true,
      message: "Notification created successfully",
      data: notification,
    };

    res.status(201).json(response);
  },
);

export const getMyNotifications = catchAsync(
  async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const isRead = req.query.isRead ? req.query.isRead === "true" : undefined;

    const result = await NotificationService.getUserNotifications(
      userId,
      page,
      limit,
      isRead,
    );

    const response: IApiResponse = {
      success: true,
      message: "Notifications retrieved successfully",
      data: {
        notifications: result.notifications,
        unreadCount: result.unreadCount,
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

export const getNotification = catchAsync(
  async (req: Request, res: Response) => {
    const { notificationId } = req.params;
    const notification =
      await NotificationService.getNotificationById(notificationId);

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found",
      });
    }

    // Check access permissions
    if (
      notification.recipient !== req.user!.userId &&
      req.user!.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const response: IApiResponse = {
      success: true,
      message: "Notification retrieved successfully",
      data: notification,
    };

    res.status(200).json(response);
  },
);

export const markAsRead = catchAsync(async (req: Request, res: Response) => {
  const { notificationId } = req.params;
  const userId = req.user!.userId;

  const notification = await NotificationService.markAsRead(
    notificationId,
    userId,
  );

  const response: IApiResponse = {
    success: true,
    message: "Notification marked as read",
    data: notification,
  };

  res.status(200).json(response);
});

export const markAllAsRead = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user!.userId;
  const result = await NotificationService.markAllAsRead(userId);

  const response: IApiResponse = {
    success: true,
    message: `${result.modifiedCount} notifications marked as read`,
    data: result,
  };

  res.status(200).json(response);
});

export const deleteNotification = catchAsync(
  async (req: Request, res: Response) => {
    const { notificationId } = req.params;
    const userId = req.user!.userId;

    await NotificationService.deleteNotification(notificationId, userId);

    const response: IApiResponse = {
      success: true,
      message: "Notification deleted successfully",
    };

    res.status(200).json(response);
  },
);

export const deleteAllNotifications = catchAsync(
  async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const result = await NotificationService.deleteAllNotifications(userId);

    const response: IApiResponse = {
      success: true,
      message: `${result.deletedCount} notifications deleted`,
      data: result,
    };

    res.status(200).json(response);
  },
);

export const getAllNotifications = catchAsync(
  async (req: Request, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const type = req.query.type as string;
    const isRead = req.query.isRead ? req.query.isRead === "true" : undefined;

    const result = await NotificationService.getAllNotifications(
      page,
      limit,
      type,
      isRead,
    );

    const response: IApiResponse = {
      success: true,
      message: "Notifications retrieved successfully",
      data: result.notifications,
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

export const getNotificationStats = catchAsync(
  async (req: Request, res: Response) => {
    const stats = await NotificationService.getNotificationStats();

    const response: IApiResponse = {
      success: true,
      message: "Notification statistics retrieved successfully",
      data: stats,
    };

    res.status(200).json(response);
  },
);
