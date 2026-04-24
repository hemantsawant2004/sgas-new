import { api } from "../../../app/config/axios.config";

export type NotificationItem = {
  id: number;
  category: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
};

export type NotificationsResponse = {
  items: NotificationItem[];
  unreadCount: number;
};

export async function fetchNotifications() {
  const { data } = await api.get("/notifications");
  return data.data as NotificationsResponse;
}

export async function markAllNotificationsRead() {
  const { data } = await api.patch("/notifications/read-all");
  return data.data as NotificationsResponse;
}

export async function markNotificationRead(notificationId: number) {
  const { data } = await api.patch(`/notifications/${notificationId}/read`);
  return data.data as NotificationItem;
}
