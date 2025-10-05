import { body } from "express-validator";

export const cartValidation = {
  addItem: [
    body("productId")
      .notEmpty()
      .withMessage("Product ID is required")
      .isMongoId()
      .withMessage("Invalid product ID"),

    body("quantity")
      .isInt({ min: 1, max: 100 })
      .withMessage("Quantity must be between 1 and 100"),
  ],

  updateItem: [
    body("quantity")
      .isInt({ min: 1, max: 100 })
      .withMessage("Quantity must be between 1 and 100"),
  ],
};
