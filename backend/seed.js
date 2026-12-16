require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const Student = require("./models/Student");
const Instructor = require("./models/Instructor");
const Admin = require("./models/Admin");
const Course = require("./models/Course");
const Enrollment = require("./models/Enrollment");

const { admins, students, instructors, courses } = require("./data");

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("Connected to MongoDB");

    await Enrollment.deleteMany({});
    await Student.deleteMany({});
    await Instructor.deleteMany({});
    await Admin.deleteMany({});
    await Course.deleteMany({});

    const hashedAdmins = await Promise.all(
      admins.map(async (admin) => ({
        ...admin,
        password: await bcrypt.hash(admin.password, 10),
      }))
    );

    const hashedStudents = await Promise.all(
      students.map(async (student) => ({
        ...student,
        password: await bcrypt.hash(student.password, 10),
      }))
    );

    const hashedInstructors = await Promise.all(
      instructors.map(async (instructor) => ({
        ...instructor,
        password: await bcrypt.hash(instructor.password, 10),
      }))
    );

    await Admin.insertMany(hashedAdmins);
    await Student.insertMany(hashedStudents);
    await Instructor.insertMany(hashedInstructors);
    await Course.insertMany(courses);

    console.log("Database seeded successfully");
    console.log(`Students: ${students.length}`);
    console.log(`Instructors: ${instructors.length}`);
    console.log(`Admins: ${admins.length}`);
    console.log(`Courses: ${courses.length}`);
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seed();
