const mongoose = require("mongoose");

const instructorSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: [true, "Instructor ID is required"],
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: [true, "Instructor name is required"],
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
    }
  }
);

module.exports = mongoose.model("Instructor", instructorSchema);
