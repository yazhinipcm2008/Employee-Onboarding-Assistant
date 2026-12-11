const express = require('express');
const router = express.Router();

const {
    getResources,
    createResource
} = require('../controllers/resourceController');

const { protect, admin } = require('../middleware/authMiddleware');

// Get all resources
router.get('/', protect, getResources);

// Create a resource
router.post('/', protect, admin, createResource);

module.exports = router;