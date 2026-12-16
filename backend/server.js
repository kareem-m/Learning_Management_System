require("dotenv").config();

const express = require("express");
const path = require("path");
const cors = require("cors");

const mongoose = require("mongoose");
const Course = require("./models/Course");
const Enrollment = require("./models/Enrollment");

const authRoutes = require("./routes/auth");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "..", "frontend")));

const handle = (route) => (req, res, next) => route(req, res).catch(next);

app.get("/api/courses", handle(async (req, res) => {
  const filter = {};
  if (req.query.category) filter.category = String(req.query.category);
  res.json(await Course.find(filter));
}));

app.get("/api/courses/:id", handle(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: "Course not found" });
  res.json(course);
}));

app.post("/api/courses", handle(async (req, res) => {
  const course = await Course.create(req.body);
  res.status(201).json(course);
}));

app.put("/api/courses/:id", handle(async (req, res) => {
  const course = await Course.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!course) return res.status(404).json({ message: "Course not found" });
  res.json(course);
}));

app.delete("/api/courses/:id", handle(async (req, res) => {
  const course = await Course.findByIdAndDelete(req.params.id);
  if (!course) return res.status(404).json({ message: "Course not found" });
  await Enrollment.deleteMany({ course: course._id });
  res.json({ message: "Course deleted" });
}));

app.get("/api/enrollments", handle(async (req, res) => {
  res.json(await Enrollment.find().populate("course", "title code"));
}));

app.post("/api/enrollments", handle(async (req, res) => {
  const enrollment = new Enrollment(req.body);
  await enrollment.validate();

  const exists = await Course.findById(enrollment.course);
  if (!exists) return res.status(404).json({ message: "Course not found" });

  await enrollment.save();
  res.status(201).json(enrollment);
}));

app.use((error, req, res, next) => {
  if (error.name === "CastError") return res.status(400).json({ message: "Invalid id or value" });
  if (error.name === "ValidationError") return res.status(400).json({ message: error.message });
  if (error.code === 11000) return res.status(400).json({ message: "This record already exists" });
  if (error.type === "entity.parse.failed") return res.status(400).json({ message: "Invalid JSON" });
  console.error(error);
  res.status(500).json({ message: "Server error" });
});



app.use("/api/auth", authRoutes);


const PORT = process.env.PORT || 3000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  })
  .catch((error) => console.error("Could not connect to MongoDB:", error.message));
