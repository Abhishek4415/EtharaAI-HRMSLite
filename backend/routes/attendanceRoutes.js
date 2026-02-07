const express = require("express");
const Attendance = require("../models/attendence");

const router = express.Router();

// Mark attendance
router.post("/", async (req, res) => {
  try {
    const { employeeId, date, status } = req.body;

    if (!employeeId || !date || !status) {
      return res.status(400).json({ message: "All fields required" });
    }

    const attendance = new Attendance({
      employeeId,
      date,
      status,
    });

    await attendance.save();
    res.status(201).json(attendance);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// Get attendance by employee
router.get("/:employeeId", async (req, res) => {
  try {
    const records = await Attendance.find({
      employeeId: req.params.employeeId,
    });
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
