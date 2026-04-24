import { Request, Response } from "express";
import {
  getNotificationsForUser,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from "./notification.service";

export const getNotificationsController = async (
  req: Request,
  res: Response
) => {
  try {
    const data = await getNotificationsForUser(req.user!.id);
    res.json({ success: true, data });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const markAllNotificationsAsReadController = async (
  req: Request,
  res: Response
) => {
  try {
    const data = await markAllNotificationsAsRead(req.user!.id);
    res.json({ success: true, data });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const markNotificationAsReadController = async (
  req: Request,
  res: Response
) => {
  try {
    const notificationId = Number(req.params.notificationId);
    const data = await markNotificationAsRead(notificationId, req.user!.id);
    res.json({ success: true, data });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};
