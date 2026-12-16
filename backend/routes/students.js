const express = require("express");
const bcrypt = require("bcryptjs");
const Enrollment = require("../models/Enrollment");
const Student = require("../models/Student");

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    res.json(await Student.find().select("-password").sort({ name: 1 }));
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    if (!String(req.body.email || "").toLowerCase().startsWith("st.")) {
      return res.status(400).json({ message: "Student email must start with st." });
    }
    const student = await Student.create({
      ...req.body,
      password: await bcrypt.hash(req.body.password, 10),
    });
    const result = student.toObject();
    delete result.password;
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
});

router.delete("/:studentId", async (req, res, next) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.studentId);
    if (!student) return res.status(404).json({ message: "Student not found" });
    await Enrollment.deleteMany({ student: student._id });
    res.json({ message: "Student and course enrollments deleted" });
  } catch (error) {
    next(error);
  }
});

router.get("/:studentId/enrollments", async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.studentId).select("_id");
    if (!student) return res.status(404).json({ message: "Student not found" });

    const enrollments = await Enrollment.find({ student: student._id })
      .populate("course", "title code instructor credits description");
    res.json(enrollments);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
