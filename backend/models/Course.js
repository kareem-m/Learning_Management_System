const mongoose = require("mongoose");

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Course title is required"],
      trim: true,
    },
    code: {
      type: String,
      required: [true, "Course code is required"],
      unique: true,
      uppercase: true,
      trim: true,
    },
    instructor: {
      type: String,
      required: [true, "Instructor is required"],
      trim: true,
    },
    instructorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Instructor",
      default: null,
    },
    credits: {
      type: Number,
      required: [true, "Credit hours are required"],
      min: [1, "Credit hours must be at least 1"],
      max: [6, "Credit hours can't be more than 6"],
    },
    description: {
      type: String,
      default: "",
      trim: true,
    }
  }
);

module.exports = mongoose.model("Course", courseSchema);
