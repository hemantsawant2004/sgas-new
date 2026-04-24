import { Guide } from "./Guide/guide.model";
import { User } from "./user/user.models";
import { Project } from "./projects/project.model";
import { ProjectMember } from "./projects/projectMember.model";
import { ProgressReport } from "./progressReport/progressReport.model";
import { Notification } from "./notifications/notification.model";

// Student created project
User.hasMany(Project, { foreignKey: "studentId" });
Project.belongsTo(User, { foreignKey: "studentId", as: "creator" });

// Guide relation
Guide.hasMany(Project, { foreignKey: "preferredGuideId" });
Project.belongsTo(Guide, {
  foreignKey: "preferredGuideId",
  as: "preferredGuide",
});

Guide.hasMany(Project, { foreignKey: "guideId", as: "assignedProjects" });
Project.belongsTo(Guide, {
  foreignKey: "guideId",
  as: "assignedGuide",
});

// Many-to-Many
Project.belongsToMany(User, {
  through: ProjectMember,
  foreignKey: "projectId",
  as: "members",
});

User.belongsToMany(Project, {
  through: ProjectMember,
  foreignKey: "studentId",
  as: "joinedProjects",
});

Project.hasMany(ProgressReport, {
  foreignKey: "projectId",
  as: "progressReports",
});

ProgressReport.belongsTo(Project, {
  foreignKey: "projectId",
  as: "project",
});

User.hasMany(ProgressReport, {
  foreignKey: "studentId",
  as: "submittedProgressReports",
});

ProgressReport.belongsTo(User, {
  foreignKey: "studentId",
  as: "student",
});

Guide.hasMany(ProgressReport, {
  foreignKey: "guideId",
  as: "progressReportsToReview",
});

ProgressReport.belongsTo(Guide, {
  foreignKey: "guideId",
  as: "guide",
});

User.hasMany(Notification, {
  foreignKey: "userId",
  as: "notifications",
});

Notification.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});
