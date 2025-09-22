require("dotenv").config();
const express = require("express");
const app = express();
const PORT = process.env.PORT;
const connectDb = require("./db/config");
const authRoutes = require("./route/autRoute");
const teacherRoute = require("./route/teacherRoute");
const studentRoute = require("./route/studentRoute");
const { authMiddleware, roleMiddleware } = require("./middleware/middleware");

app.use(express.json());
app.use("/auth", authRoutes);
app.use(
  "/teacher/assignments",
  authMiddleware,
  roleMiddleware(["teacher"]),
  teacherRoute
);
app.use(
  "/student/assignment",
  authMiddleware,
  roleMiddleware(["student"]),
  studentRoute
);
connectDb();

app.listen(PORT, () => console.log("server start"));
