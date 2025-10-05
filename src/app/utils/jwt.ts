import jwt, { SignOptions } from "jsonwebtoken";
import config from "../config";
import { AppError, errorTypes } from "./errors";

export interface JWTPayload {
  userId: string;
  role: string;
}

export const jwtUtils = {
  generateTokens: (userId: string, role: string) => {
    const payload: JWTPayload = { userId, role };

    const accessSecret = config.jwt_access_secret;
    const refreshSecret = config.jwt_refresh_secret;

    if (!accessSecret || !refreshSecret) {
      throw new AppError(
        "JWT secrets not configured",
        errorTypes.INTERNAL_SERVER_ERROR,
      );
    }

    const accessOptions: SignOptions = {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      expiresIn: (config.jwt_access_expires_in || "1d") as any,
    };

    const refreshOptions: SignOptions = {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      expiresIn: (config.jwt_refresh_expires_in || "30d") as any,
    };

    const accessToken = jwt.sign(payload, accessSecret, accessOptions);
    const refreshToken = jwt.sign(payload, refreshSecret, refreshOptions);

    return { accessToken, refreshToken };
  },

  generateAccessToken: (userId: string, role: string) => {
    const payload: JWTPayload = { userId, role };
    const accessSecret = config.jwt_access_secret;

    if (!accessSecret) {
      throw new AppError(
        "JWT access secret not configured",
        errorTypes.INTERNAL_SERVER_ERROR,
      );
    }

    const options: SignOptions = {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      expiresIn: (config.jwt_access_expires_in || "1d") as any,
    };

    return jwt.sign(payload, accessSecret, options);
  },

  verifyAccessToken: (token: string): JWTPayload => {
    const accessSecret = config.jwt_access_secret;

    if (!accessSecret) {
      throw new AppError(
        "JWT access secret not configured",
        errorTypes.INTERNAL_SERVER_ERROR,
      );
    }

    try {
      return jwt.verify(token, accessSecret) as JWTPayload;
    } catch {
      throw new AppError("Invalid access token", errorTypes.UNAUTHORIZED);
    }
  },

  verifyRefreshToken: (token: string): JWTPayload => {
    const refreshSecret = config.jwt_refresh_secret;

    if (!refreshSecret) {
      throw new AppError(
        "JWT refresh secret not configured",
        errorTypes.INTERNAL_SERVER_ERROR,
      );
    }

    try {
      return jwt.verify(token, refreshSecret) as JWTPayload;
    } catch {
      throw new AppError("Invalid refresh token", errorTypes.UNAUTHORIZED);
    }
  },
};
