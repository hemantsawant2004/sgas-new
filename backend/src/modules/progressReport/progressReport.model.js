"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProgressReport = void 0;
const sequelize_1 = require("sequelize");
const database_1 = require("../../config/database");
class ProgressReport extends sequelize_1.Model {
}
exports.ProgressReport = ProgressReport;
ProgressReport.init({
    id: { type: sequelize_1.DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    projectId: { type: sequelize_1.DataTypes.INTEGER, allowNull: false },
    studentId: { type: sequelize_1.DataTypes.INTEGER, allowNull: false },
    guideId: { type: sequelize_1.DataTypes.INTEGER, allowNull: false },
    phase: { type: sequelize_1.DataTypes.INTEGER, allowNull: false },
    title: { type: sequelize_1.DataTypes.STRING, allowNull: false },
    summary: { type: sequelize_1.DataTypes.TEXT, allowNull: false },
    documentName: { type: sequelize_1.DataTypes.STRING, allowNull: false },
    documentPath: { type: sequelize_1.DataTypes.STRING, allowNull: false },
    status: {
        type: sequelize_1.DataTypes.ENUM("pending", "needs_changes", "completed"),
        allowNull: false,
        defaultValue: "pending",
    },
    guideRemark: { type: sequelize_1.DataTypes.TEXT, allowNull: true, defaultValue: null },
    reviewedAt: { type: sequelize_1.DataTypes.DATE, allowNull: true, defaultValue: null },
}, {
    sequelize: database_1.sequelize,
    tableName: "progress_reports",
    timestamps: true,
    indexes: [
        {
            unique: true,
            fields: ["projectId", "phase"],
        },
    ],
});
