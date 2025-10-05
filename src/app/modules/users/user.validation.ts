import { body } from "express-validator";

export const userValidation = {
  register: [
    body("name")
      .trim()
      .notEmpty()
      .withMessage("Name is required")
      .isLength({ min: 2, max: 50 })
      .withMessage("Name must be between 2 and 50 characters"),

    body("email")
      .isEmail()
      .withMessage("Please provide a valid email")
      .normalizeEmail(),

    body("password")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters long")
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
      .withMessage(
        "Password must contain at least one lowercase letter, one uppercase letter, and one number",
      ),

    body("role")
      .optional()
      .isIn(["admin", "vendor", "customer"])
      .withMessage("Role must be admin, vendor, or customer"),

    body("phone")
      .optional()
      .isMobilePhone("any")
      .withMessage("Please provide a valid phone number"),
  ],

  login: [
    body("email")
      .isEmail()
      .withMessage("Please provide a valid email")
      .normalizeEmail(),

    body("password").notEmpty().withMessage("Password is required"),
  ],

  updateProfile: [
    body("name")
      .optional()
      .trim()
      .isLength({ min: 2, max: 50 })
      .withMessage("Name must be between 2 and 50 characters"),

    body("phone")
      .optional()
      .isMobilePhone("any")
      .withMessage("Please provide a valid phone number"),

    body("address.street")
      .optional()
      .trim()
      .isLength({ min: 5, max: 100 })
      .withMessage("Street address must be between 5 and 100 characters"),

    body("address.city")
      .optional()
      .trim()
      .isLength({ min: 2, max: 50 })
      .withMessage("City must be between 2 and 50 characters"),

    body("address.state")
      .optional()
      .trim()
      .isLength({ min: 2, max: 50 })
      .withMessage("State must be between 2 and 50 characters"),

    body("address.zipCode")
      .optional()
      .trim()
      .isLength({ min: 3, max: 10 })
      .withMessage("Zip code must be between 3 and 10 characters"),

    body("address.country")
      .optional()
      .trim()
      .isLength({ min: 2, max: 50 })
      .withMessage("Country must be between 2 and 50 characters"),
  ],

  changePassword: [
    body("currentPassword")
      .notEmpty()
      .withMessage("Current password is required"),

    body("newPassword")
      .isLength({ min: 6 })
      .withMessage("New password must be at least 6 characters long")
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
      .withMessage(
        "New password must contain at least one lowercase letter, one uppercase letter, and one number",
      ),
  ],
};
