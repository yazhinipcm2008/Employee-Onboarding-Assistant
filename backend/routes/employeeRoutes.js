const express = require('express');
const router = express.Router();

const {
    getEmployees,
    getEmployeeById
} = require('../controllers/employeeController');

const { protect } = require('../middleware/authMiddleware');

// Get all employees
router.get('/', protect, getEmployees);

// Get employee by ID
router.get('/:id', protect, getEmployeeById);

module.exports = router;