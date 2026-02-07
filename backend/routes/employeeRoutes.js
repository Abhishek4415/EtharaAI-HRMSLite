const express = require("express");
const Employee = require("../models/employee");

const router = express.Router();

// Add employee
router.post("/", async (req, res) => {
  try {
    const { employeeId, fullName, email, department } = req.body;

    if (!employeeId || !fullName || !email || !department) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existing = await Employee.findOne({ employeeId });
    if (existing) {
      return res.status(409).json({ message: "Employee ID already exists" });
    }

    const employee = new Employee({
      employeeId,
      fullName,
      email,
      department,
    });

    await employee.save();
    res.status(201).json(employee);
  }catch (error) {
    console.error("EMPLOYEE FETCH ERROR:", error);
    res.status(500).json({ message: error.message });
  }

});

// Get all employees
router.get("/", async (req, res) => {
  try {
    const employees = await Employee.find();
    res.json(employees);
  } catch (error) {
    console.error("EMPLOYEE FETCH ERROR:", error);
    res.status(500).json({ message: error.message });
  }

});

// Delete employee
router.delete("/:id", async (req, res) => {
  try {
    await Employee.findByIdAndDelete(req.params.id);
    res.json({ message: "Employee deleted" });
  } catch (error) {
    console.error("EMPLOYEE FETCH ERROR:", error);
    res.status(500).json({ message: error.message });
  }

});

module.exports = router;
