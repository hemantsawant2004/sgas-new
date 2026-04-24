import { Transaction } from "sequelize";
import { User } from "../user/user.models";
import {
  Notification,
  NotificationCategory,
} from "./notification.model";
import { Guide } from "../Guide/guide.model";

type NotificationPayload = {
  category: NotificationCategory;
  title: string;
  message: string;
};

const uniqueIds = (ids: Array<number | null | undefined>) =>
  [...new Set(ids.filter((id): id is number => Number.isInteger(id)))];

export const createNotificationsForUsers = async (
  userIds: Array<number | null | undefined>,
  payload: NotificationPayload,
  transaction?: Transaction
) => {
  const recipients = uniqueIds(userIds);

  if (!recipients.length) {
    return [];
  }

  return Notification.bulkCreate(
    recipients.map((userId) => ({
      userId,
      category: payload.category,
      title: payload.title,
      message: payload.message,
    })),
    { transaction }
  );
};

export const resolveGuideNotificationUserIds = async (
  guides: Array<
    | {
        userId?: number | null;
        username?: string | null;
      }
    | null
    | undefined
  >,
  transaction?: Transaction
) => {
  const directUserIds = uniqueIds(guides.map((guide) => guide?.userId));
  const usernames = [
    ...new Set(
      guides
        .map((guide) => guide?.username?.trim())
        .filter((username): username is string => Boolean(username))
    ),
  ];

  if (!usernames.length) {
    return directUserIds;
  }

  const users = await User.findAll({
    where: {
      role: "guide",
      username: usernames,
    },
    attributes: ["id", "username"],
    transaction,
  });

  const matchedUserIds = users.map((user) => user.id);
  const usernameToUserId = new Map(users.map((user) => [user.username, user.id]));

  for (const guide of guides) {
    if (!guide?.userId && guide?.username) {
      const resolvedUserId = usernameToUserId.get(guide.username);

      if (resolvedUserId) {
        await Guide.update(
          { userId: resolvedUserId },
          {
            where: {
              username: guide.username,
              userId: null,
            },
            transaction,
          }
        );
      }
    }
  }

  return uniqueIds([...directUserIds, ...matchedUserIds]);
};

export const createNotificationsForRole = async (
  role: "admin" | "guide" | "student",
  payload: NotificationPayload,
  transaction?: Transaction
) => {
  const users = await User.findAll({
    where: { role },
    attributes: ["id"],
    transaction,
  });

  return createNotificationsForUsers(
    users.map((user) => user.id),
    payload,
    transaction
  );
};

export const getNotificationsForUser = async (userId: number) => {
  const [items, unreadCount] = await Promise.all([
    Notification.findAll({
      where: { userId },
      order: [["createdAt", "DESC"]],
      limit: 20,
    }),
    Notification.count({
      where: { userId, isRead: false },
    }),
  ]);

  return {
    items,
    unreadCount,
  };
};

export const markAllNotificationsAsRead = async (userId: number) => {
  await Notification.update(
    { isRead: true },
    {
      where: {
        userId,
        isRead: false,
      },
    }
  );

  return getNotificationsForUser(userId);
};

export const markNotificationAsRead = async (
  notificationId: number,
  userId: number
) => {
  const notification = await Notification.findOne({
    where: { id: notificationId, userId },
  });

  if (!notification) {
    throw new Error("Notification not found.");
  }

  if (!notification.isRead) {
    notification.isRead = true;
    await notification.save();
  }

  return notification;
};
