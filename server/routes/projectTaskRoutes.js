const express = require('express');
const router = express.Router({ mergeParams: true });
const { protect } = require('../middleware/authMiddleware');
const { isProjectMember } = require('../middleware/roleMiddleware');
const { createTask, getTasksByProject } = require('../controllers/taskController');

router.use(protect);

router.post('/', isProjectMember, createTask);
router.get('/', isProjectMember, getTasksByProject);

module.exports = router;