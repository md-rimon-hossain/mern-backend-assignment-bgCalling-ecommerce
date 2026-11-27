import { Request, Response, NextFunction } from "express";
import { jwtUtils } from "../utils/jwt";
import { AppError } from "../utils/errors";
import { UserRole } from "../interfaces";

export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const token = req.header("Authorization")?.replace("Bearer ", "");

    if (!token) {
      return next(new AppError("Access denied. No token provided.", 401));
    }

    const decoded = jwtUtils.verifyAccessToken(token);

    if (!decoded) {
      return next(new AppError("Invalid token", 401));
    }

    // We'll add email from the user lookup in the service layer
    req.user = {
      userId: decoded.userId,
      role: decoded.role as UserRole,
      email: "", // Will be populated by service layer if needed
    };

    next();
  } catch (error) {
    next(error);
  }
};

export const authorize = (...roles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new AppError("Access denied. User not authenticated.", 401));
    }

    if (!roles.includes(req.user.role)) {
      return next(
        new AppError("Access denied. Insufficient permissions.", 403),
      );
    }
    next();
  };
};
