const mongoose = require("mongoose");

const adminSchema = new mongoose.Schema({
  id: {
    type: String,
    required: [true, "Admin ID is required"],
    unique: true,
    trim: true,
  },
  name: {
    type: String,
    required: [true, "Admin name is required"],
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
});

module.exports = mongoose.model("Admin", adminSchema);
