import { body } from "express-validator";

export const categoryValidation = {
  create: [
    body("name")
      .trim()
      .notEmpty()
      .withMessage("Category name is required")
      .isLength({ min: 2, max: 100 })
      .withMessage("Category name must be between 2 and 100 characters"),

    body("description")
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage("Description cannot be more than 500 characters"),

    body("image")
      .optional()
      .trim()
      .isURL()
      .withMessage("Image must be a valid URL"),
  ],

  update: [
    body("name")
      .optional()
      .trim()
      .notEmpty()
      .withMessage("Category name cannot be empty")
      .isLength({ min: 2, max: 100 })
      .withMessage("Category name must be between 2 and 100 characters"),

    body("description")
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage("Description cannot be more than 500 characters"),

    body("image")
      .optional()
      .trim()
      .isURL()
      .withMessage("Image must be a valid URL"),

    body("isActive")
      .optional()
      .isBoolean()
      .withMessage("isActive must be a boolean value"),
  ],
};
