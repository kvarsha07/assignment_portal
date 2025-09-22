const mongoose = require("mongoose");
const Status = require("../enum/status.enum");

const userSchemas = new mongoose.Schema({
  name: { type: String, require: true },
  email: {
    type: String,
    required: true,
    unique: true,
    index: true,
    match: [/^\S+@\S+\.\S+$/, "Please enter a valid email address"],
    lowercase: true,
    trim: true,
  },
  password: { type: String },
  role: { type: String, enum: Object.values(Status) },
});
module.exports = mongoose.model("User", userSchemas);
