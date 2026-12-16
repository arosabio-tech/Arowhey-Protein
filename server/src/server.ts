import http from "node:http";
import { createApp } from "./app";
import { connectDatabase, disconnectDatabase } from "./config/database";
import { env } from "./config/env";

async function bootstrap(): Promise<void> {
  await connectDatabase(env.MONGODB_URI);

  const app = createApp();
  const server = http.createServer(app);

  server.listen(env.PORT, () => {
    console.info(`Server running in ${env.NODE_ENV} mode on port ${env.PORT}`);
  });

  let isShuttingDown = false;

  const shutdown = (signal: string) => {
    if (isShuttingDown) {
      return;
    }
    isShuttingDown = true;

    console.info(`Received ${signal}. Shutting down gracefully...`);
    server.close(async (closeError) => {
      if (closeError) {
        console.error("Error closing HTTP server:", closeError);
        process.exit(1);
      }

      try {
        await disconnectDatabase();
        process.exit(0);
      } catch (dbError) {
        console.error("Error disconnecting from database:", dbError);
        process.exit(1);
      }
    });
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

bootstrap().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
