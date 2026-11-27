import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.join(process.cwd(), ".env") });

export default {
  port: process.env.PORT || 5000,
  node_env: process.env.NODE_ENV || "development",
  database_url: process.env.MONGODB_URI || "",
  bcrypt_salt_rounds: Number(process.env.BCRYPT_SALT_ROUNDS) || 12,
  jwt_access_secret: process.env.JWT_SECRET || "fallback-secret",
  jwt_refresh_secret:
    process.env.JWT_REFRESH_SECRET || "fallback-refresh-secret",
  jwt_access_expires_in: process.env.JWT_EXPIRES_IN || "1d",
  jwt_refresh_expires_in: process.env.JWT_REFRESH_EXPIRES_IN || "30d",
  max_file_size: Number(process.env.MAX_FILE_SIZE) || 5242880, // 5MB
  upload_dir: process.env.UPLOAD_DIR || "uploads",

  email_host: process.env.EMAIL_HOST,
  email_port: Number(process.env.EMAIL_PORT) || 587,
  email_user: process.env.EMAIL_USER,
  email_pass: process.env.EMAIL_PASS,
  admin_email: process.env.ADMIN_EMAIL || "admin@ecommerce.com",
  admin_password: process.env.ADMIN_PASSWORD || "Admin@123456",
};
