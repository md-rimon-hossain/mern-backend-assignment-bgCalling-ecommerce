import { Server } from "http";
import app from "./app";
import config from "./app/config";
import { connectDB } from "./app/config/database";
import { logger } from "./app/utils/logger";


// Handle uncaught exceptions
process.on("uncaughtException", (err: Error) => {
  logger.error("Uncaught Exception! Shutting down...", err);
  process.exit(1);
});


let server: Server;

async function startServer() {
  try {
    // Connect to database
    await connectDB();

    // Start server
    server = app.listen(config.port, () => {
      logger.info(`🚀 Ecommerce API Server is running on port ${config.port}`, "rimon", "rimon");
      logger.info(`🌍 Environment: ${config.node_env}`);
    });
  } catch (error) {
    logger.error("Failed to start server:", error);
    process.exit(1);
  }
}


// Handle unhandled promise rejections
process.on("unhandledRejection", (err: Error) => {
  logger.error("Unhandled Rejection! Shutting down...", err);
  if (server) {
    server.close(() => {
      process.exit(1);
    });
  } else {
    process.exit(1);
  }
});




// Handle SIGTERM
process.on("SIGTERM", () => {
  logger.info("SIGTERM received! Shutting down gracefully...");
  if (server) {
    server.close(() => {
      logger.info("Server closed!");
      process.exit(0);
    });
  }
});

startServer();
