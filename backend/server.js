require("dotenv").config();

const express = require("express");
const path = require("path");
const cors = require("cors");

const mongoose = require("mongoose");

const authRoutes = require("./routes/auth");
const courseRoutes = require("./routes/courses");
const enrollmentRoutes = require("./routes/enrollments");
const studentRoutes = require("./routes/students");
const instructorRoutes = require("./routes/instructors");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "..", "frontend")));

app.use("/api/auth", authRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/enrollments", enrollmentRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/instructors", instructorRoutes);


app.use((error, req, res, next) => {
  if (error.name === "CastError") return res.status(400).json({ message: "Invalid id or value" });
  if (error.name === "ValidationError") return res.status(400).json({ message: error.message });
  if (error.code === 11000) return res.status(400).json({ message: "This record already exists" });
  if (error.type === "entity.parse.failed") return res.status(400).json({ message: "Invalid JSON" });
  console.error(error);
  res.status(500).json({ message: "Server error" });
});

const PORT = process.env.PORT || 3000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  })
  .catch((error) => console.error("Could not connect to MongoDB:", error.message));
