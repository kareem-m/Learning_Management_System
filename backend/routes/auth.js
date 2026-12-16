const express = require("express");
const bcrypt = require("bcryptjs");

const Student = require("../models/Student");
const Instructor = require("../models/Instructor");
const Admin = require("../models/Admin");

const router = express.Router();

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    let Model;
    let role;

    if (normalizedEmail.startsWith("ad.")) {
      Model = Admin;
      role = "admin";
    } else if (normalizedEmail.startsWith("st.")) {
      Model = Student;
      role = "student";
    } else if (normalizedEmail.startsWith("in.")) {
      Model = Instructor;
      role = "instructor";
    } else {
      return res.status(400).json({
        message: "Email must start with ad., st., or in.",
      });
    }

    const user = await Model.findOne({
      email: normalizedEmail,
    });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    return res.json({
      message: "Login successful",
      role,
      user: {
        _id: user._id,
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    return res.status(500).json({
      message: "Something went wrong",
    });
  }
});

module.exports = router;
