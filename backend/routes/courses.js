const express = require("express");
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");
const Instructor = require("../models/Instructor");

const router = express.Router();
const handle = (route) => (req, res, next) => route(req, res).catch(next);

router.get("/", handle(async (req, res) => {
  const filter = {};
  if (req.query.category) filter.category = String(req.query.category);
  res.json(await Course.find(filter));
}));

router.get("/:id", handle(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: "Course not found" });
  res.json(course);
}));

router.post("/", handle(async (req, res) => {
  const instructor = await Instructor.findById(req.body.instructorId).select("name");
  if (!instructor) return res.status(404).json({ message: "Instructor not found" });
  const course = await Course.create({
    ...req.body,
    instructor: instructor.name,
    instructorId: instructor._id,
  });
  res.status(201).json(course);
}));

router.put("/:id", handle(async (req, res) => {
  const course = await Course.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!course) return res.status(404).json({ message: "Course not found" });
  res.json(course);
}));

router.delete("/:id", handle(async (req, res) => {
  const course = await Course.findByIdAndDelete(req.params.id);
  if (!course) return res.status(404).json({ message: "Course not found" });
  await Enrollment.deleteMany({ course: course._id });
  res.json({ message: "Course deleted" });
}));

module.exports = router;
