const Assignment = require("../model/teacherModel");
require("../model/auth");
const mongoose = require("mongoose");
const Submission = require("../model/studentModel");
const Status = require("../enum/status.enum");

const createAssignments = async (req, res) => {
  try {
    const { title, description, dueDate, status } = req.body;
    if (!title || !dueDate) {
      return res.status(400).json({ msg: "Title and dueDate are required" });
    }
    const parsedDate = new Date(dueDate);
    if (isNaN(parsedDate.getTime())) {
      return res.status(400).json({
        msg: "Invalid dueDate format. Must be a valid ISO date string.",
      });
    }
    // Create assignment
    const assignment = await Assignment.create({
      title,
      description,
      dueDate,
      status: Status.DRAFT,
      createdBy: req.user.id,
    });
    return res.status(201).json({
      msg: "Assignment created successfully",
      assignment,
    });
  } catch (error) {
    res.status(500).json({ msg: "Internal server eror" }, error);
  }
};

const getAssignment = async (req, res) => {
  try {
    // pagination
    const status = req.query.status;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const filter = {};
    if (status) {
      filter.status = status;
    }

    const skip = (page - 1) * limit;
    const [assigments, total] = await Promise.all([
      Assignment.find(filter).skip(skip).limit(limit),
      Assignment.countDocuments(filter),
    ]);

    return res.status(200).json({
      total,
      assigments,
    });
  } catch (error) {
    return res.status(500).json({ msg: "Internal server error" });
  }
};

const getByIdAssignmemt = async (req, res) => {
  try {
    const id = req.params.id;

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ msg: "Invalid assignment ID" });
    }

    const assignment = await Assignment.findById(id);
    if (!assignment) {
      return res.status(404).json({ msg: "Assignment not found" });
    }

    return res.status(200).json({
      msg: "Assignmemt fetch successfully",
      assignment,
    });
  } catch (error) {
    return res.status(500).json({ msg: "Internal server error" });
  }
};

const updateAssign = async (req, res) => {
  try {
    const id = req.params.id;

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ msg: "ID not found" });
    }

    const parsedDate = new Date(req.body.dueDate);
    if (isNaN(parsedDate.getTime())) {
      return res.status(400).json({
        msg: "Invalid dueDate format. Must be a valid ISO date string.",
      });
    }
    const assignement = await Assignment.findById(id);

    if (!assignement) {
      return res.status(400).json({ msg: "Assignment not found" });
    }
    // only editable if Draft
    if (assignement.status !== Status.DRAFT) {
      return res
        .status(400)
        .json({ msg: "Only Draft assignments can be updated" });
    }

    const updated = await Assignment.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });
    return res.status(200).json({
      msg: "Updated successfully",
      updated,
    });
  } catch (error) {
    return res.status(500).json({ msg: "Internal server error" });
  }
};

const deleteAssign = async (req, res) => {
  try {
    const id = req.params.id;

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ msg: "ID not found" });
    }

    const assignement = await Assignment.findById(id);

    if (assignement.status !== Status.DRAFT) {
      return res
        .status(400)
        .json({ msg: "Only Draft assignments can be updated" });
    }
    const deleted = await Assignment.findByIdAndDelete(id, req.body, {
      new: true,
    });

    return res.status(200).json({
      msg: "Delete assignment successfull",
      deleted,
    });
  } catch (error) {
    return res.status(500).json({ msg: "ID not found" });
  }
};

const statusUpdate = async (req, res) => {
  try {
    const id = req.params.id;
    const { status } = req.body;

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ msg: "ID not found" });
    }

    if (!status || !Object.values(Status).includes(status)) {
      return res.status(400).json({ msg: "Invalid status value" });
    }

    const assigment = await Assignment.findById(id);
    if (!assigment) {
      return res.status(404).json({ msg: "Assignment not found" });
    }

    if (assigment.status === Status.DRAFT && status !== Status.PUBLISHED) {
      return res
        .status(400)
        .json({ msg: "Draft can only be changed to Published" });
    }

    if (assigment.status === Status.PUBLISHED && status !== Status.COMPLETED) {
      return res
        .status(400)
        .json({ msg: "Pulished can only be changed to Completed" });
    }

    if (assigment.status === Status.COMPLETED) {
      return res
        .status(400)
        .json({ msg: "Completed assignments cannot be changed" });
    }

    assigment.status = status;
    await assigment.save();
    return res.status(200).json({
      msg: `Assignment status chaged to ${status}`,
      assigment,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ msg: "Internal server error" });
  }
};

const getAllSubmissingByStudent = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const [submission, total] = await Promise.all([
      Submission.find()
        .populate("assignmentId", "title dueDate status")
        .populate("studentId", "name email")
        .skip(skip)
        .limit(limit)
        .sort({ submittedAt: -1 }),
      Submission.countDocuments(),
    ]);
    return res.status(200).json({
      msg: "fetch all assignment",
      total,
      submission,
    });
  } catch (error) {
    return res.status(500).json({ msg: "Internal server error" });
  }
};

const markSubmissionReviewed = async (req, res) => {
  try {
    const submissionId = req.params.id;
    const reviewedId = req.user && req.user.id;
    const reviewedRole = req.user && req.user.role;

    if (!submissionId || !mongoose.Types.ObjectId.isValid(submissionId)) {
      return res.status(404).json({ msg: "ID not found" });
    }

    if (!reviewedId) {
      return res.status(401).json({ msg: "Authentication required" });
    }

    if (!reviewedRole || !reviewedRole.toLowerCase() == "teacher") {
      return res
        .status(403)
        .json({ msg: "Only teachers can mark submissions as reviewed" });
    }

    const submission = await Submission.findById(submissionId);
    if (!submission) {
      return res.status(404).json({ msg: "Submission not found" });
    }
    submission.reviewed = true;
    submission.reviewedAt = new Date();
    submission.reviewedBy = reviewedId;

    await submission.save();

    return res.status(200).json({
      msg: `Submission marked as ${
        submission.reviewed ? "reviewed" : "not reviewed"
      }`,
      submission,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ msg: "Internal server error" });
  }
};

module.exports = {
  createAssignments,
  getAssignment,
  getByIdAssignmemt,
  updateAssign,
  deleteAssign,
  statusUpdate,
  getAllSubmissingByStudent,
  markSubmissionReviewed,
};
