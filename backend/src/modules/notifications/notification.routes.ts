import { Router } from "express";
import { requireAuth } from "../../middlewares/auth";
import {
  getNotificationsController,
  markAllNotificationsAsReadController,
  markNotificationAsReadController,
} from "./notification.controller";

const notificationRoutes = Router();

notificationRoutes.use(requireAuth);
notificationRoutes.get("/", getNotificationsController);
notificationRoutes.patch("/read-all", markAllNotificationsAsReadController);
notificationRoutes.patch("/:notificationId/read", markNotificationAsReadController);

export default notificationRoutes;
