import { Request, Response, NextFunction } from "express";
import { validationResult } from "express-validator";
import { IApiResponse } from "../interfaces";

export const validateRequest = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const response: IApiResponse = {
      success: false,
      message: "Validation failed",
      data: errors.array(),
    };

    res.status(400).json(response);
    return;
  }

  next();
};
