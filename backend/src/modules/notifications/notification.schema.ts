import { DataTypes } from "sequelize";
import { sequelize } from "../../config/database";

export const ensureNotificationSchema = async () => {
  const queryInterface = sequelize.getQueryInterface();

  try {
    const table = await queryInterface.describeTable("notifications");

    if (!table.category) {
      await queryInterface.addColumn("notifications", "category", {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: "project_created",
      });
    }

    if (!table.isRead) {
      await queryInterface.addColumn("notifications", "isRead", {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      });
    }
  } catch (error: any) {
    if (error?.name === "SequelizeDatabaseError" || error?.original?.code === "ER_NO_SUCH_TABLE") {
      return;
    }

    throw error;
  }
};
