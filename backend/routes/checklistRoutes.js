const express = require('express');
const router = express.Router();

const {
    getChecklists,
    createChecklist,
    updateTaskStatus
} = require('../controllers/checklistController');

const { protect, admin } = require('../middleware/authMiddleware');

// Get all checklists
router.get('/', protect, getChecklists);

// Create a checklist
router.post('/', protect, admin, createChecklist);

// Update task completion status
router.patch('/:id/tasks/:taskId', protect, updateTaskStatus);

module.exports = router;