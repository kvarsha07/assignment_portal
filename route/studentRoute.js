const express = require("express");
const router = express.Router();
const {
  getPublishedAssignments,
  getPublishedAssignmentsId,
  submitAssignment,
  getMySubmissions,
  getMySubmissionsById,
} = require("../controllers/studentController");

router.get("/", getPublishedAssignments);
router.get("/:id", getPublishedAssignmentsId);
router.post("/:id", submitAssignment);
router.get("/allsubmit/:id", getMySubmissions);
router.get("/submit/:id", getMySubmissionsById);

module.exports = router;
