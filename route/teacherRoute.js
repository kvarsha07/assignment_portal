const express = require("express");
const router = express.Router();
const {
  createAssignments,
  getAssignment,
  getByIdAssignmemt,
  updateAssign,
  deleteAssign,
  statusUpdate,
  getAllSubmissingByStudent,
  markSubmissionReviewed,
} = require("../controllers/teacherController");

router.get("/submit", getAllSubmissingByStudent);
router.post("/create", createAssignments);
router.get("/", getAssignment);
router.get("/:id", getByIdAssignmemt);
router.put("/:id", updateAssign);
router.delete("/:id", deleteAssign);
router.patch("/status/:id", statusUpdate);
router.patch("/:id/review", markSubmissionReviewed);

module.exports = router;
