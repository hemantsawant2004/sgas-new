import { DataTypes, Model, Optional } from "sequelize";
import { sequelize } from "../../config/database";

export type NotificationCategory =
  | "project_created"
  | "guide_added"
  | "admin_review_required"
  | "guide_assigned"
  | "progress_report_submitted"
  | "progress_report_reviewed"
  | "project_completed";

interface NotificationAttributes {
  id: number;
  userId: number;
  category: NotificationCategory;
  title: string;
  message: string;
  isRead: boolean;
}

interface NotificationCreationAttributes
  extends Optional<NotificationAttributes, "id" | "isRead"> {}

export class Notification
  extends Model<NotificationAttributes, NotificationCreationAttributes>
  implements NotificationAttributes
{
  declare id: number;
  declare userId: number;
  declare category: NotificationCategory;
  declare title: string;
  declare message: string;
  declare isRead: boolean;
}

Notification.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    category: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    message: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    isRead: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
  },
  {
    sequelize,
    tableName: "notifications",
    timestamps: true,
    indexes: [
      {
        fields: ["userId", "isRead", "createdAt"],
      },
    ],
  }
);
