const Checklist = require('../models/Checklist');

// Get all checklists
const getChecklists = async (req, res) => {
    try {
        const checklists = await Checklist.find()
            .populate('assignedTo', 'name email');

        const result = checklists.map(checklist => {
            const totalTasks = checklist.tasks.length;

            const completedTasks = checklist.tasks.filter(
                task => task.completed
            ).length;

            const progress = totalTasks === 0
                ? 0
                : Math.round((completedTasks / totalTasks) * 100);

            return {
                ...checklist.toObject(),
                totalTasks,
                completedTasks,
                progress: `${progress}%`
            };
        });

        res.status(200).json(result);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Create a checklist
const createChecklist = async (req, res) => {
    try {
        const checklist = await Checklist.create(req.body);

        res.status(201).json({
            message: 'Checklist created successfully',
            checklist
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Update task completion status
const updateTaskStatus = async (req, res) => {
    try {
        const { completed } = req.body;

        const checklist = await Checklist.findById(req.params.id);

        if (!checklist) {
            return res.status(404).json({
                message: 'Checklist not found'
            });
        }

        // Allow only Admin or assigned Employee
if (
    req.user.role !== 'admin' &&
    String(checklist.assignedTo) !== req.user.id
) {
    return res.status(403).json({
        message: 'You cannot update this checklist'
    });
}

        const task = checklist.tasks.id(req.params.taskId);

        if (!task) {
            return res.status(404).json({
                message: 'Task not found'
            });
        }

        task.completed = completed;

        await checklist.save();

        res.status(200).json({
            message: 'Task status updated successfully',
            checklist
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getChecklists,
    createChecklist,
    updateTaskStatus
};