import { body } from "express-validator";

export const createPaymentValidation = [
  body("order")
    .notEmpty()
    .withMessage("Order ID is required")
    .isString()
    .withMessage("Order ID must be a string"),

  body("amount")
    .isNumeric()
    .withMessage("Amount must be a number")
    .isFloat({ min: 0 })
    .withMessage("Amount cannot be negative"),

  body("paymentMethod")
    .isIn(["card", "bank_transfer", "digital_wallet", "cash_on_delivery"])
    .withMessage("Invalid payment method"),

  body("transactionId")
    .optional()
    .isString()
    .withMessage("Transaction ID must be a string"),
];

export const updatePaymentStatusValidation = [
  body("status")
    .isIn(["pending", "completed", "failed", "refunded"])
    .withMessage("Invalid payment status"),

  body("transactionId")
    .optional()
    .isString()
    .withMessage("Transaction ID must be a string"),
];
