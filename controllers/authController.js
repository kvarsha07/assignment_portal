const User = require("../model/auth");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const Roles = require("../enum/role.enum");
require("dotenv").config();

const registerByStudent = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const role = Roles.STUDENT;
    if (!name || !email || !password) {
      return res.status(400).json({ msg: "All fields are required" });
    }

    const existUser = await User.findOne({ email });

    if (existUser) {
      return res.status(400).json({ msg: "email already existed" });
    }

    // password hasing 2
    const hashedPassword = await bcrypt.hash(String(password), 10);
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: String(role).toLowerCase(),
    });

    return res.status(201).json({
      msg: " Register successfully",
      user: {
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ msg: "Internal server error" }, error);
  }
};
const registerByTeacher = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ msg: "All fields are required" });
    }
    const role = Roles.TEACHER;

    const existUser = await User.findOne({ email });

    if (existUser) {
      return res.status(400).json({ msg: "email already existed" });
    }

    // password hasing 2
    const hashedPassword = await bcrypt.hash(String(password), 10);
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: role,
    });

    return res.status(201).json({
      msg: " Register successfully",
      user: {
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ msg: "Internal server error" }, error);
  }
};
const userLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ msg: "email and password are required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ msg: "This email is not registered" });
    }

    // verify password
    const isMatch = await bcrypt.compare(String(password), user.password);
    if (!isMatch) {
      return res.status(401).json({ msg: "Invalid credential" });
    }

    // jwt token generate
    const payload = { userId: user._id, role: user.role };
    const token = jwt.sign(payload, process.env.SECRET_KEY, {
      expiresIn: process.env.EXPIRE_IN,
    });

    return res.status(200).json({
      msg: "Login successful",
      token,
      user: {
        id: user._id,
        role: user.role,
      },
    });
  } catch (error) {
    return res.status(500).json({ msg: "Internal server error" }, error);
  }
};
module.exports = { registerByStudent, registerByTeacher, userLogin };
