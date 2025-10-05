import express, { Application, Request, Response } from "express";
import cors from "cors";
import path from "path";
import routes from "./app/routes";
import { globalErrorHandler } from "./app/middlewares/errorHandler";

const app: Application = express();

// Middleware
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(express.static(path.join(__dirname, "public")));

// CORS configuration
app.use(
  cors({
    origin:
      process.env.NODE_ENV === "production"
        ? ["https://your-frontend-domain.com"]
        : ["http://localhost:3000", "http://localhost:3001"],
    credentials: true,
  }),
);

// Routes
app.use("/api/v1", routes);

// Root route
app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "Welcome to Ecommerce Backend API",
    version: "1.0.0",
    documentation: "/api/v1/health",
  });
});

// Handle undefined routes
app.use("*", (req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
  });
});

// Global error handler
app.use(globalErrorHandler);

export default app;
