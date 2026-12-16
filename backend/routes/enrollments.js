const express = require("express");
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");
const Student = require("../models/Student");

const router = express.Router();
const handle = (route) => (req, res, next) => route(req, res).catch(next);

router.get("/", handle(async (req, res) => {
  res.json(await Enrollment.find().populate("course", "title code"));
}));

router.post("/", handle(async (req, res) => {
  const enrollment = new Enrollment(req.body);
  await enrollment.validate();

  const courseExists = await Course.findById(enrollment.course);
  if (!courseExists) return res.status(404).json({ message: "Course not found" });

  const studentExists = await Student.findById(enrollment.student);
  if (!studentExists) return res.status(404).json({ message: "Student not found" });

  await enrollment.save();
  res.status(201).json(enrollment);
}));

module.exports = router;
