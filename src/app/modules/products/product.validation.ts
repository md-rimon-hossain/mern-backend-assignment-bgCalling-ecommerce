import { body } from "express-validator";

export const productValidation = {
  create: [
    body("name")
      .trim()
      .notEmpty()
      .withMessage("Product name is required")
      .isLength({ min: 2, max: 200 })
      .withMessage("Product name must be between 2 and 200 characters"),

    body("description")
      .trim()
      .notEmpty()
      .withMessage("Product description is required")
      .isLength({ min: 10, max: 2000 })
      .withMessage("Description must be between 10 and 2000 characters"),

    body("price")
      .isNumeric()
      .withMessage("Price must be a number")
      .isFloat({ min: 0 })
      .withMessage("Price cannot be negative"),

    body("discountPrice")
      .optional()
      .isNumeric()
      .withMessage("Discount price must be a number")
      .isFloat({ min: 0 })
      .withMessage("Discount price cannot be negative"),

    body("category")
      .notEmpty()
      .withMessage("Product category is required")
      .isMongoId()
      .withMessage("Invalid category ID"),

    body("images")
      .isArray({ min: 1 })
      .withMessage("At least one product image is required"),

    body("images.*").isURL().withMessage("Each image must be a valid URL"),

    body("stock")
      .isInt({ min: 0 })
      .withMessage("Stock must be a non-negative integer"),

    body("sku")
      .trim()
      .notEmpty()
      .withMessage("SKU is required")
      .isLength({ min: 3, max: 50 })
      .withMessage("SKU must be between 3 and 50 characters"),

    body("tags").optional().isArray().withMessage("Tags must be an array"),

    body("tags.*")
      .optional()
      .trim()
      .isLength({ min: 1, max: 30 })
      .withMessage("Each tag must be between 1 and 30 characters"),
  ],

  update: [
    body("name")
      .optional()
      .trim()
      .notEmpty()
      .withMessage("Product name cannot be empty")
      .isLength({ min: 2, max: 200 })
      .withMessage("Product name must be between 2 and 200 characters"),

    body("description")
      .optional()
      .trim()
      .notEmpty()
      .withMessage("Description cannot be empty")
      .isLength({ min: 10, max: 2000 })
      .withMessage("Description must be between 10 and 2000 characters"),

    body("price")
      .optional()
      .isNumeric()
      .withMessage("Price must be a number")
      .isFloat({ min: 0 })
      .withMessage("Price cannot be negative"),

    body("discountPrice")
      .optional()
      .isNumeric()
      .withMessage("Discount price must be a number")
      .isFloat({ min: 0 })
      .withMessage("Discount price cannot be negative"),

    body("category").optional().isMongoId().withMessage("Invalid category ID"),

    body("images")
      .optional()
      .isArray({ min: 1 })
      .withMessage("At least one product image is required"),

    body("images.*")
      .optional()
      .isURL()
      .withMessage("Each image must be a valid URL"),

    body("stock")
      .optional()
      .isInt({ min: 0 })
      .withMessage("Stock must be a non-negative integer"),

    body("tags").optional().isArray().withMessage("Tags must be an array"),

    body("isActive")
      .optional()
      .isBoolean()
      .withMessage("isActive must be a boolean value"),
  ],
};
