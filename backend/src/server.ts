import dotenv from "dotenv";
dotenv.config();
import app from "./app";
import { sequelize } from "./config/database";
import { ensureNotificationSchema } from "./modules/notifications/notification.schema";
import "./modules";

const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;
const shouldAlterSchema = process.env.DB_SYNC_ALTER === "true";

async function start() {
  try {
    await sequelize.authenticate();
    await sequelize.sync(shouldAlterSchema ? { alter: true } : undefined);
    await ensureNotificationSchema();
    console.log(
      `Database synced${shouldAlterSchema ? " with alter mode enabled" : ""}`
    );

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }
}

start();
