const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: [true, "Student ID is required"],
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: [true, "Student name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
    },
    phoneNumber: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
    },
    level: {
      type: Number,
      required: [true, "Level is required"],
      min: 1,
      max: 4,
    },
    department: {
      type: String,
      required: [true, "Department is required"],
      trim: true,
    },
  }
);

module.exports = mongoose.model("Student", studentSchema);
