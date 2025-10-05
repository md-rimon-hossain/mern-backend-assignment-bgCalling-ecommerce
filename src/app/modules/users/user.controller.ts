import { Request, Response } from "express";
import { UserService } from "./user.service";
import { catchAsync } from "../../utils/errors";
import { IApiResponse } from "../../interfaces";

export class UserController {
  // Register a new user
  static register = catchAsync(async (req: Request, res: Response) => {
    const result = await UserService.registerUser(req.body);

    const response: IApiResponse = {
      success: true,
      message: "User registered successfully",
      data: result,
    };

    res.status(201).json(response);
  });

  // Login user
  static login = catchAsync(async (req: Request, res: Response) => {
    const { email, password } = req.body;
    const result = await UserService.loginUser(email, password);

    const response: IApiResponse = {
      success: true,
      message: "User logged in successfully",
      data: result,
    };

    res.status(200).json(response);
  });

  // Get user profile
  static getProfile = catchAsync(async (req: Request, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User not authenticated",
      });
    }

    const result = await UserService.getUserProfile(userId);

    const response: IApiResponse = {
      success: true,
      message: "Profile retrieved successfully",
      data: result,
    };

    res.status(200).json(response);
  });

  // Update user profile
  static updateProfile = catchAsync(async (req: Request, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User not authenticated",
      });
    }

    const result = await UserService.updateUserProfile(userId, req.body);

    const response: IApiResponse = {
      success: true,
      message: "Profile updated successfully",
      data: result,
    };

    res.status(200).json(response);
  });

  // Change password
  static changePassword = catchAsync(async (req: Request, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User not authenticated",
      });
    }

    const { currentPassword, newPassword } = req.body;
    await UserService.changePassword(userId, currentPassword, newPassword);

    const response: IApiResponse = {
      success: true,
      message: "Password changed successfully",
    };

    res.status(200).json(response);
  });

  // Refresh token
  static refreshToken = catchAsync(async (req: Request, res: Response) => {
    const { refreshToken } = req.body;
    const result = await UserService.refreshToken(refreshToken);

    const response: IApiResponse = {
      success: true,
      message: "Token refreshed successfully",
      data: result,
    };

    res.status(200).json(response);
  });

  // Admin: Get all users
  static getAllUsers = catchAsync(async (req: Request, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const role = req.query.role as string;
    const search = req.query.search as string;

    const result = await UserService.getAllUsers(page, limit, role, search);

    const response: IApiResponse = {
      success: true,
      message: "Users retrieved successfully",
      data: result.users,
      meta: {
        page: result.page,
        limit,
        total: result.total,
        totalPages: result.totalPages,
      },
    };

    res.status(200).json(response);
  });

  // Admin: Update user by admin
  static updateUserByAdmin = catchAsync(async (req: Request, res: Response) => {
    const { userId } = req.params;
    const result = await UserService.updateUserByAdmin(userId, req.body);

    const response: IApiResponse = {
      success: true,
      message: "User updated successfully",
      data: result,
    };

    res.status(200).json(response);
  });

  // Admin: Delete user
  static deleteUser = catchAsync(async (req: Request, res: Response) => {
    const { userId } = req.params;
    await UserService.deleteUser(userId);

    const response: IApiResponse = {
      success: true,
      message: "User deleted successfully",
    };

    res.status(200).json(response);
  });
}
