const mongoose = require("mongoose");

const enrollmentSchema = new mongoose.Schema(
  {
    studentName: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
    },
    studentId: {
      type: String,
      required: [true, "University ID is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, "Email is not valid"],
    },
    level: {
      type: String,
      required: [true, "Level is required"],
      enum: {
        values: ["Level 1", "Level 2", "Level 3", "Level 4"],
        message: "Level must be Level 1, 2, 3 or 4",
      },
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: [true, "Course is required"],
    },
  },
  { timestamps: true }
);

// A student can enroll in the same course only once
enrollmentSchema.index({ studentId: 1, course: 1 }, { unique: true });

module.exports = mongoose.model("Enrollment", enrollmentSchema);
