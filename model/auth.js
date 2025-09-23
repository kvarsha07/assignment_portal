const mongoose = require("mongoose");
const Roles = require("../enum/role.enum");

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
  role: { type: String, enum: Object.values(Roles) },
});
module.exports = mongoose.model("User", userSchemas);
