require("dotenv").config();
const mongoose = require("mongoose");
const Course = require("./models/Course");
const Enrollment = require("./models/Enrollment");
const courses = require("./data");

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    // Start from a clean database
    await Enrollment.deleteMany({});
    await Course.deleteMany({});

    const added = await Course.insertMany(courses);
    console.log(`Added ${added.length} courses`);
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
