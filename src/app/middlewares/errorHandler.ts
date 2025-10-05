import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/errors";
import { IApiResponse } from "../interfaces";
import config from "../config";

export const globalErrorHandler = (
  err: AppError | Error,
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  let statusCode = 500;
  let message = "Internal Server Error";

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
  } else if (err.name === "ValidationError") {
    statusCode = 400;
    message = "Validation Error";
  } else if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid ID format";
  } else if (
    err.name === "MongoServerError" &&
    "code" in err &&
    err.code === 11000
  ) {
    statusCode = 409;
    message = "Duplicate entry found";
  } else if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid token";
  } else if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Token expired";
  }

  const response: IApiResponse = {
    success: false,
    message,
    ...(config.node_env === "development" && { stack: err.stack }),
  };

  res.status(statusCode).json(response);
  next();
};

export const notFoundHandler = (req: Request, res: Response): void => {
  const response: IApiResponse = {
    success: false,
    message: `Route ${req.originalUrl} not found`,
  };

  res.status(404).json(response);
};
