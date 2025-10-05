import { body } from "express-validator";

export const createOrderValidation = [
  body("shippingAddress.street")
    .notEmpty()
    .withMessage("Street address is required")
    .isString()
    .withMessage("Street must be a string"),

  body("shippingAddress.city")
    .notEmpty()
    .withMessage("City is required")
    .isString()
    .withMessage("City must be a string"),

  body("shippingAddress.state")
    .notEmpty()
    .withMessage("State is required")
    .isString()
    .withMessage("State must be a string"),

  body("shippingAddress.zipCode")
    .notEmpty()
    .withMessage("Zip code is required")
    .isString()
    .withMessage("Zip code must be a string"),

  body("shippingAddress.country")
    .notEmpty()
    .withMessage("Country is required")
    .isString()
    .withMessage("Country must be a string"),
];

export const updateOrderStatusValidation = [
  body("status")
    .isIn([
      "pending",
      "confirmed",
      "processing",
      "shipped",
      "delivered",
      "cancelled",
    ])
    .withMessage("Invalid order status"),
];
