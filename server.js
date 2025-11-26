// server.js

// ====== LOAD ENV VARIABLES (.env) ======
require("dotenv").config();

// ====== IMPORTS ======
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");

// ====== MODELS ======
const Event = require("./models/Event");
const Registration = require("./models/Registration");

// ====== AUTH ======
const authRoutes = require("./routes/authRoutes");
const { authenticate, requireAdmin } = require("./middleware/auth");

// ====== APP SETUP ======
const app = express();

// Config values
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

// ✅ Safety check: MONGO_URI must exist
if (!MONGO_URI) {
  console.error("❌ MONGO_URI is not defined in .env file");
  process.exit(1);
}

// ====== MIDDLEWARE ======
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public"))); // serves index.html, admin.html

// ====== AUTH ROUTES ======
app.use("/api/auth", authRoutes);

// ====== FRONTEND ROUTES ======

// Student page - root URL (http://localhost:5000/)
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Admin page - http://localhost:5000/admin
app.get("/admin", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "admin.html"));
});

// ====== API ROUTES (BACKEND) ======

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "OK", message: "College Event Management API running" });
});

// ---------- EVENTS ----------

// Get all events (student + admin, public)
app.get("/api/events", async (req, res) => {
  try {
    const events = await Event.find().sort({ date: 1 });
    res.json(events);
  } catch (err) {
    console.error("Error fetching events:", err);
    res.status(500).json({ error: "Failed to fetch events" });
  }
});

// Create a new event (Admin only)
app.post("/api/events", authenticate, requireAdmin, async (req, res) => {
  try {
    const { title, description, date, venue, department, maxSeats } = req.body;

    if (!title || !date) {
      return res.status(400).json({ error: "Title and Date are required" });
    }

    const event = new Event({
      title,
      description,
      date,
      venue,
      department,
      maxSeats,
    });

    const saved = await event.save();
    res.status(201).json(saved);
  } catch (err) {
    console.error("Error creating event:", err);
    res.status(500).json({ error: "Failed to create event" });
  }
});

// Delete an event + its registrations (Admin only)
app.delete("/api/events/:id", authenticate, requireAdmin, async (req, res) => {
  try {
    const eventId = req.params.id;

    await Registration.deleteMany({ event: eventId });
    await Event.findByIdAndDelete(eventId);

    res.json({ message: "Event and its registrations deleted" });
  } catch (err) {
    console.error("Error deleting event:", err);
    res.status(500).json({ error: "Failed to delete event" });
  }
});

// ---------- REGISTRATIONS ----------

// Student registration (we *allow only logged-in on frontend*, backend is open)
// If you want to *force* login in backend also, add `authenticate` in the route.
app.post("/api/events/:id/register", async (req, res) => {
  try {
    const eventId = req.params.id;
    const { studentName, usn, department, email, phone } = req.body;

    if (!studentName || !usn) {
      return res
        .status(400)
        .json({ error: "Student Name and USN are required" });
    }

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }

    const reg = new Registration({
      event: eventId,
      studentName,
      usn,
      department,
      email,
      phone,
    });

    const saved = await reg.save();
    res.status(201).json({
      message: "Registration successful",
      registration: saved,
    });
  } catch (err) {
    console.error("Error registering student:", err);
    res.status(500).json({ error: "Failed to register" });
  }
});

// Get all registrations for an event (Admin only)
app.get(
  "/api/events/:id/registrations",
  authenticate,
  requireAdmin,
  async (req, res) => {
    try {
      const eventId = req.params.id;
      const regs = await Registration.find({ event: eventId }).sort({
        registeredAt: -1,
      });
      res.json(regs);
    } catch (err) {
      console.error("Error fetching registrations:", err);
      res.status(500).json({ error: "Failed to fetch registrations" });
    }
  }
);

// ====== DB CONNECTION + START SERVER ======
mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB connected");
    app.listen(PORT, () => {
      console.log(`Server running → http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err);
    process.exit(1);
  });
