const mongoose = require("mongoose");
const Status = require("../enum/status.enum");

const assignmentSchema = new mongoose.Schema(
  {
    title: String,
    description: String,
    dueDate: Date,
    status: {
      type: String,
      enum: Object.values(Status),
      default: Status.DRAFT,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);
module.exports = mongoose.model("Assignment", assignmentSchema);
