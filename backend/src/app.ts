import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { authRouter, userRouter } from "./modules/user/user.routes";
import { env } from './config/env';
import guideRouter from "./modules/Guide/guide.route";
import AdminGuideRoutes from "./modules/Admin/ManageGuides/guide.route";
import AdminStudentRoutes from "./modules/Admin/ManageStudents/students.routes";
import StudentGuideRoutes from "./modules/Student/guides/guides.routes";
import projectRoutes from "./modules/projects/project.routes";
import progressReportRoutes from "./modules/progressReport/progressReport.routes";
import notificationRoutes from "./modules/notifications/notification.routes";
import path from "path";

const app = express();

app.use(
  cors({
    origin: env.WEB_ORIGIN,
    credentials: true,
  })
);

app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser(process.env.COOKIE_SECRET || 'default_secret'));
app.use("/uploads", express.static(path.resolve(process.cwd(), "uploads")));


app.use("/api/auth", authRouter);
app.use("/api/users", userRouter);
app.use("/api/guides", guideRouter)
app.use("/api/admin-guides", AdminGuideRoutes);
app.use("/api/admin-students",AdminStudentRoutes);//all students to adim
app.use("/api/student-guides",StudentGuideRoutes);//all guides to admin
app.use("/api/projects", projectRoutes);//create project
app.use("/api/admin/guides", AdminGuideRoutes);//admin sets max projects limit for guide
app.use("/api/progress-reports", progressReportRoutes);
app.use("/api/notifications", notificationRoutes);

// Error handler
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error("Error caught:", err);
  res.status(500).json({ message: "Internal server error" });
});

export default app;
