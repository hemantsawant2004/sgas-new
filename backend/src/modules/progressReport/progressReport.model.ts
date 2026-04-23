import { DataTypes, Model, Optional } from "sequelize";
import { sequelize } from "../../config/database";

export type ProgressReportStatus = "pending" | "needs_changes" | "completed";

interface ProgressReportAttributes {
  id: number;
  projectId: number;
  studentId: number;
  guideId: number;
  phase: number;
  title: string;
  summary: string;
  documentName: string;
  documentPath: string;
  status: ProgressReportStatus;
  guideRemark: string | null;
  reviewedAt: Date | null;
}

interface ProgressReportCreationAttributes
  extends Optional<
    ProgressReportAttributes,
    "id" | "status" | "guideRemark" | "reviewedAt"
  > {}

export class ProgressReport
  extends Model<ProgressReportAttributes, ProgressReportCreationAttributes>
  implements ProgressReportAttributes
{
  public id!: number;
  public projectId!: number;
  public studentId!: number;
  public guideId!: number;
  public phase!: number;
  public title!: string;
  public summary!: string;
  public documentName!: string;
  public documentPath!: string;
  public status!: ProgressReportStatus;
  public guideRemark!: string | null;
  public reviewedAt!: Date | null;
}

ProgressReport.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    projectId: { type: DataTypes.INTEGER, allowNull: false },
    studentId: { type: DataTypes.INTEGER, allowNull: false },
    guideId: { type: DataTypes.INTEGER, allowNull: false },
    phase: { type: DataTypes.INTEGER, allowNull: false },
    title: { type: DataTypes.STRING, allowNull: false },
    summary: { type: DataTypes.TEXT, allowNull: false },
    documentName: { type: DataTypes.STRING, allowNull: false },
    documentPath: { type: DataTypes.STRING, allowNull: false },
    status: {
      type: DataTypes.ENUM("pending", "needs_changes", "completed"),
      allowNull: false,
      defaultValue: "pending",
    },
    guideRemark: { type: DataTypes.TEXT, allowNull: true, defaultValue: null },
    reviewedAt: { type: DataTypes.DATE, allowNull: true, defaultValue: null },
  },
  {
    sequelize,
    tableName: "progress_reports",
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ["projectId", "phase"],
      },
    ],
  }
);
