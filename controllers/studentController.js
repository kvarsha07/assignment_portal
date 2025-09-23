const Assignment = require("../model/teacherModel");
const Submission = require("../model/studentModel");

const mongoose = require("mongoose");
const Status = require("../enum/status.enum");

const getPublishedAssignments = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const filter = { status: Status.PUBLISHED };

    console.log("getPublishedAssignments called", { page, limit, filter });

    const [assignments, total] = await Promise.all([
      Assignment.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Assignment.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(total / limit);

    return res.status(200).json({
      page,
      limit,
      total,
      totalPages,
      assignments,
    });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ msg: "Internal server error", error: error.message });
  }
};

const getPublishedAssignmentsId = async (req, res) => {
  try {
    const id = req.params.id;
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ msg: "Invalid assignment ID" });
    }

    const assigments = await Assignment.findOne({
      _id: id,
      status: Status.PUBLISHED,
    });

    if (!assigments) {
      return res.status(404).json({ msg: "Published assignment not found" });
    }
    return res.status(200).json({
      msg: "Assignment details fetched successfully",
      assigments,
    });
  } catch (error) {
    return res.status(500).json({ msg: "Internal server error" });
  }
};

const submitAssignment = async (req, res) => {
  try {
    const studentId = req.user && req.user.id;
    if (!studentId) {
      return res.status(401).json({ msg: "Authentication required" });
    }
    const assignmentId = req.params.id;
    const { answer } = req.body;

    if (!assignmentId || !mongoose.Types.ObjectId.isValid(assignmentId)) {
      return res.status(400).json({ msg: "Invalid assignment ID" });
    }
    if (!answer || String(answer).trim().length === 0) {
      return res.status(400).json({ msg: "Answer is required" });
    }

    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) {
      return res.status(404).json({ msg: "Assignment not found" });
    }
    if (assignment.status !== "Published") {
      return res
        .status(400)
        .json({ msg: "Assignment is not open for submissions" });
    }
    const now = new Date();
    if (assignment.dueDate && now > new Date(assignment.dueDate)) {
      return res.status(400).json({
        msg: "Assignment due date has passed. Submissions are closed.",
      });
    }

    // Check if student already submitted
    const existing = await Submission.findOne({ assignmentId, studentId });
    if (existing) {
      return res.status(409).json({
        msg: "You have already submitted an answer for this assignment",
      });
    }
    const submission = await Submission.create({
      assignmentId,
      studentId,
      answer,
      submittedAt: now,
    });

    return res.status(201).json({
      msg: "Submission created successfully",
      submission: {
        id: submission._id,
        assignmentId: submission.assignmentId,
        studentId: submission.studentId,
        answer: submission.answer,
        submittedAt: submission.submittedAt,
        reviewed: submission.reviewed,
      },
    });
  } catch (error) {
    return res.status(500).json({ msg: "Internal server error" });
  }
};

const getMySubmissions = async (req, res) => {
  try {
    const studentId = req.user.id;

    // filter query

    const page = parseInt(req.query.id) || 1;
    const limit = parseInt(req.query.id) || 10;
    const skip = (page - 1) * limit;

    const [submission, total] = await Promise.all([
      Submission.find({ studentId })
        .populate("assignmentId", "title dueDate status")
        .skip(skip)
        .limit(limit)
        .sort({ submittedAt: -1 }),
      Submission.countDocuments({ studentId }),
    ]);

    return res.status(200).json({
      msg: "submitted assignments fetched successfully",
      total,
      submission,
    });
  } catch (error) {
    return res.status(500).json({ msg: "Internal server error" });
  }
};

const getMySubmissionsById = async (req, res) => {
  try {
    const submissionId = req.params.id;

    if (!submissionId || !mongoose.Types.ObjectId.isValid(submissionId)) {
      return res.status(400).json({ msg: "Invalid submission ID" });
    }

    const submission = await Submission.findById(submissionId)
      .populate("assignmentId", "title dueDate status ")
      .populate("studentId", "name email role");

    if (!submission) {
      return res.status(404).json({ msg: "Submission not found" });
    }

    return res.status(200).json({
      msg: "Submission details fetched successfully",
      submission,
    });
  } catch (error) {
    return res.status(500).json({ msg: "Internal server error" });
  }
};
module.exports = {
  getPublishedAssignments,
  getPublishedAssignmentsId,
  submitAssignment,
  getMySubmissions,
  getMySubmissionsById,
};
