import { body } from "express-validator";

export const createNotificationValidation = [
  body("recipient")
    .notEmpty()
    .withMessage("Recipient is required")
    .isString()
    .withMessage("Recipient must be a string"),

  body("title")
    .notEmpty()
    .withMessage("Title is required")
    .isString()
    .withMessage("Title must be a string")
    .isLength({ max: 100 })
    .withMessage("Title cannot exceed 100 characters"),

  body("message")
    .notEmpty()
    .withMessage("Message is required")
    .isString()
    .withMessage("Message must be a string")
    .isLength({ max: 500 })
    .withMessage("Message cannot exceed 500 characters"),

  body("type")
    .isIn(["order", "payment", "product", "general"])
    .withMessage("Invalid notification type"),
];
