const express = require("express");
const router = express.Router();
const {
  userLogin,
  registerByStudent,
  registerByTeacher,
} = require("../controllers/authController");

router.post("/student/register", registerByStudent);
router.post("/teacher/register", registerByTeacher);
router.post("/login", userLogin);

module.exports = router;
