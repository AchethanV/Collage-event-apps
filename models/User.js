// models/User.js
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    usn: { type: String }, // student register number if you want
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      // only allow college mail like something@dsu.edu.in
      match: /@dsu\.edu\.in$/i,
    },
    password: { type: String, required: true }, // hashed
    department: { type: String },
    role: {
      type: String,
      enum: ["student", "admin"],
      default: "student",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
