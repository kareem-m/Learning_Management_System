const express = require("express");
const bcrypt = require("bcryptjs");
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");
const Instructor = require("../models/Instructor");

const router = express.Router();
const handle = (route) => (req, res, next) => route(req, res).catch(next);

router.get("/", handle(async (req, res) => {
  res.json(await Instructor.find().select("-password").sort({ name: 1 }));
}));

router.post("/", handle(async (req, res) => {
  if (!String(req.body.email || "").toLowerCase().startsWith("in.")) {
    return res.status(400).json({ message: "Instructor email must start with in." });
  }
  const instructor = await Instructor.create({
    ...req.body,
    password: await bcrypt.hash(req.body.password, 10),
  });
  const result = instructor.toObject();
  delete result.password;
  res.status(201).json(result);
}));

router.delete("/:instructorId", handle(async (req, res) => {
  const instructor = await Instructor.findById(req.params.instructorId);
  if (!instructor) return res.status(404).json({ message: "Instructor not found" });

  await Course.updateMany(
    {
      $or: [
        { instructorId: instructor._id },
        { instructorId: null, instructor: instructor.name },
      ],
    },
    { $set: { instructorId: null, instructor: "Unassigned" } },
  );
  await instructor.deleteOne();
  res.json({ message: "Instructor deleted; assigned courses are now unassigned" });
}));

router.get("/:instructorId/courses", handle(async (req, res) => {
  const instructor = await Instructor.findById(req.params.instructorId).select("name");
  if (!instructor) return res.status(404).json({ message: "Instructor not found" });
  const courses = await Course.find({
    $or: [{ instructorId: instructor._id }, { instructor: instructor.name }],
  }).sort({ title: 1 });
  res.json(courses);
}));

router.get("/:instructorId/courses/:courseId/enrollments", handle(async (req, res) => {
  const instructor = await Instructor.findById(req.params.instructorId).select("name");
  if (!instructor) return res.status(404).json({ message: "Instructor not found" });
  const course = await Course.findOne({
    _id: req.params.courseId,
    $or: [{ instructorId: instructor._id }, { instructor: instructor.name }],
  });
  if (!course) return res.status(404).json({ message: "Course not found" });
  const enrollments = await Enrollment.find({ course: course._id, status: { $ne: "dropped" } })
    .populate("student", "id name email level department")
    .sort({ "student.name": 1 });
  res.json(enrollments);
}));

router.patch("/:instructorId/enrollments/:enrollmentId/grade", handle(async (req, res) => {
  const instructor = await Instructor.findById(req.params.instructorId).select("name");
  if (!instructor) return res.status(404).json({ message: "Instructor not found" });
  const enrollment = await Enrollment.findById(req.params.enrollmentId).populate("course", "instructor instructorId");
  if (!enrollment) return res.status(404).json({ message: "Enrollment not found" });
  const assigned = enrollment.course.instructor === instructor.name
    || String(enrollment.course.instructorId) === String(instructor._id);
  if (!assigned) return res.status(403).json({ message: "This course is not assigned to you" });

  const grade = Number(req.body.grade);
  if (!Number.isFinite(grade) || grade < 0 || grade > 100) {
    return res.status(400).json({ message: "Grade must be between 0 and 100" });
  }
  enrollment.grade = grade;
  enrollment.status = "completed";
  await enrollment.save();
  res.json(enrollment);
}));

router.delete("/:instructorId/enrollments/:enrollmentId", handle(async (req, res) => {
  const instructor = await Instructor.findById(req.params.instructorId).select("name");
  if (!instructor) return res.status(404).json({ message: "Instructor not found" });
  const enrollment = await Enrollment.findById(req.params.enrollmentId).populate("course", "instructor instructorId");
  if (!enrollment) return res.status(404).json({ message: "Enrollment not found" });
  const assigned = enrollment.course.instructor === instructor.name
    || String(enrollment.course.instructorId) === String(instructor._id);
  if (!assigned) return res.status(403).json({ message: "This course is not assigned to you" });
  await enrollment.deleteOne();
  res.json({ message: "Student removed from course" });
}));

module.exports = router;
