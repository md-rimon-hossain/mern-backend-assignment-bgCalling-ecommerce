import bcrypt from "bcrypt";
import User from "./user.model";
import { IUser, IAuthResponse } from "../../interfaces";
import { AppError, errorTypes } from "../../utils/errors";
import { jwtUtils } from "../../utils/jwt";
import config from "../../config";

export class UserService {
  // Register a new user
  static async registerUser(userData: Partial<IUser>): Promise<IAuthResponse> {
    const existingUser = await User.findOne({ email: userData.email });
    if (existingUser) {
      throw new AppError(
        "User already exists with this email",
        errorTypes.CONFLICT,
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(
      userData.password!,
      config.bcrypt_salt_rounds,
    );

    // Create user with default role as customer
    const newUser = await User.create({
      ...userData,
      password: hashedPassword,
      role: userData.role || "customer",
      isEmailVerified: false,
      isActive: true,
    });

    // Generate tokens
    const tokens = jwtUtils.generateTokens(
      newUser._id.toString(),
      newUser.role,
    );

    // Remove password from response
    const userResponse = newUser.toObject();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    delete (userResponse as any).password;

    return {
      user: userResponse,
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  }

  // Login user
  static async loginUser(
    email: string,
    password: string,
  ): Promise<IAuthResponse> {
    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      throw new AppError("Invalid email or password", errorTypes.UNAUTHORIZED);
    }

    if (!user.isActive) {
      throw new AppError("Account is deactivated", errorTypes.FORBIDDEN);
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new AppError("Invalid email or password", errorTypes.UNAUTHORIZED);
    }

    // Generate tokens
    const tokens = jwtUtils.generateTokens(user._id.toString(), user.role);

    // Remove password from response
    const userResponse = user.toObject();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    delete (userResponse as any).password;

    return {
      user: userResponse,
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  }

  // Get user profile
  static async getUserProfile(userId: string): Promise<IUser> {
    const user = await User.findById(userId);
    if (!user) {
      throw new AppError("User not found", errorTypes.NOT_FOUND);
    }
    return user;
  }

  // Update user profile
  static async updateUserProfile(
    userId: string,
    updateData: Partial<IUser>,
  ): Promise<IUser> {
    const user = await User.findByIdAndUpdate(
      userId,
      { $set: updateData },
      { new: true, runValidators: true },
    );

    if (!user) {
      throw new AppError("User not found", errorTypes.NOT_FOUND);
    }

    return user;
  }

  // Change password
  static async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
  ): Promise<void> {
    const user = await User.findById(userId).select("+password");
    if (!user) {
      throw new AppError("User not found", errorTypes.NOT_FOUND);
    }

    // Verify current password
    const isCurrentPasswordValid = await bcrypt.compare(
      currentPassword,
      user.password,
    );
    if (!isCurrentPasswordValid) {
      throw new AppError(
        "Current password is incorrect",
        errorTypes.UNAUTHORIZED,
      );
    }

    // Hash new password
    const hashedNewPassword = await bcrypt.hash(
      newPassword,
      config.bcrypt_salt_rounds,
    );

    // Update password
    await User.findByIdAndUpdate(userId, { password: hashedNewPassword });
  }

  // Admin: Get all users
  static async getAllUsers(
    page = 1,
    limit = 10,
    role?: string,
    search?: string,
  ): Promise<{
    users: IUser[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const filter: Record<string, unknown> = {};

    if (role) {
      filter.role = role;
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      User.find(filter).skip(skip).limit(limit).sort({ createdAt: -1 }),
      User.countDocuments(filter),
    ]);

    return {
      users,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  // Admin: Update user role or status
  static async updateUserByAdmin(
    userId: string,
    updateData: Partial<IUser>,
  ): Promise<IUser> {
    const user = await User.findByIdAndUpdate(
      userId,
      { $set: updateData },
      { new: true, runValidators: true },
    );

    if (!user) {
      throw new AppError("User not found", errorTypes.NOT_FOUND);
    }

    return user;
  }

  // Admin: Delete user
  static async deleteUser(userId: string): Promise<void> {
    const user = await User.findByIdAndDelete(userId);
    if (!user) {
      throw new AppError("User not found", errorTypes.NOT_FOUND);
    }
  }

  // Refresh token
  static async refreshToken(token: string): Promise<{ accessToken: string }> {
    try {
      const decoded = jwtUtils.verifyRefreshToken(token);

      const user = await User.findById(decoded.userId);
      if (!user || !user.isActive) {
        throw new AppError("Invalid refresh token", errorTypes.UNAUTHORIZED);
      }

      const accessToken = jwtUtils.generateAccessToken(
        decoded.userId,
        decoded.role,
      );

      return { accessToken };
    } catch {
      throw new AppError("Invalid refresh token", errorTypes.UNAUTHORIZED);
    }
  }
}
