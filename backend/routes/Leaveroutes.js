const express = require("express");
const Leave = require("../models/Leave");
const Employee = require("../models/employee");

const router = express.Router();

// Get all leave requests
router.get("/", async (req, res) => {
  try {
    const { status, employeeId } = req.query;
    let query = {};

    if (status) {
      query.status = status;
    }
    if (employeeId) {
      query.employeeId = employeeId;
    }

    const leaves = await Leave.find(query).sort({ createdAt: -1 });
    res.json(leaves);
  } catch (error) {
    console.error("Error fetching leaves:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get leave request by ID
router.get("/:id", async (req, res) => {
  try {
    const leave = await Leave.findById(req.params.id);
    if (!leave) {
      return res.status(404).json({ message: "Leave request not found" });
    }
    res.json(leave);
  } catch (error) {
    console.error("Error fetching leave:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get leave requests by employee
router.get("/employee/:employeeId", async (req, res) => {
  try {
    const leaves = await Leave.find({
      employeeId: req.params.employeeId,
    }).sort({ createdAt: -1 });
    res.json(leaves);
  } catch (error) {
    console.error("Error fetching employee leaves:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Create new leave request
router.post("/", async (req, res) => {
  try {
    const { employeeId, leaveType, startDate, endDate, reason } = req.body;

    // Validation
    if (!employeeId || !leaveType || !startDate || !endDate || !reason) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // Check if employee exists
    const employee = await Employee.findById(employeeId);
    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    // Validate dates
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (end < start) {
      return res
        .status(400)
        .json({ message: "End date cannot be before start date" });
    }

    // Check for overlapping leaves
    const overlappingLeave = await Leave.findOne({
      employeeId,
      status: { $in: ["Pending", "Approved"] },
      $or: [
        {
          startDate: { $lte: endDate },
          endDate: { $gte: startDate },
        },
      ],
    });

    if (overlappingLeave) {
      return res.status(409).json({
        message: "Employee already has a leave request for this period",
      });
    }

    const leave = new Leave({
      employeeId,
      leaveType,
      startDate,
      endDate,
      reason,
    });

    await leave.save();
    res.status(201).json(leave);
  } catch (error) {
    console.error("Error creating leave:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Update leave status (Approve/Reject)
router.patch("/:id", async (req, res) => {
  try {
    const { status, adminNote } = req.body;

    if (!status) {
      return res.status(400).json({ message: "Status is required" });
    }

    if (!["Pending", "Approved", "Rejected"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const leave = await Leave.findById(req.params.id);
    if (!leave) {
      return res.status(404).json({ message: "Leave request not found" });
    }

    leave.status = status;
    if (adminNote) {
      leave.adminNote = adminNote;
    }

    await leave.save();
    res.json(leave);
  } catch (error) {
    console.error("Error updating leave:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Delete leave request
router.delete("/:id", async (req, res) => {
  try {
    const leave = await Leave.findByIdAndDelete(req.params.id);
    if (!leave) {
      return res.status(404).json({ message: "Leave request not found" });
    }
    res.json({ message: "Leave request deleted successfully" });
  } catch (error) {
    console.error("Error deleting leave:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get leave statistics for an employee
router.get("/stats/:employeeId", async (req, res) => {
  try {
    const leaves = await Leave.find({ employeeId: req.params.employeeId });

    const stats = {
      total: leaves.length,
      pending: leaves.filter((l) => l.status === "Pending").length,
      approved: leaves.filter((l) => l.status === "Approved").length,
      rejected: leaves.filter((l) => l.status === "Rejected").length,
      byType: {},
    };

    // Count by leave type
    leaves.forEach((leave) => {
      if (!stats.byType[leave.leaveType]) {
        stats.byType[leave.leaveType] = 0;
      }
      if (leave.status === "Approved") {
        stats.byType[leave.leaveType]++;
      }
    });

    res.json(stats);
  } catch (error) {
    console.error("Error fetching leave stats:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;