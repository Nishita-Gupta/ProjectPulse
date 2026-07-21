const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { isTaskProjectMember } = require('../middleware/roleMiddleware');
const { getTaskById, updateTask, deleteTask } = require('../controllers/taskController');
const { addComment, getCommentsByTask } = require('../controllers/commentController');

router.use(protect);

router.get('/:id', isTaskProjectMember, getTaskById);
router.put('/:id', isTaskProjectMember, updateTask);
router.delete('/:id', isTaskProjectMember, deleteTask);

router.post('/:id/comments', isTaskProjectMember, addComment);
router.get('/:id/comments', isTaskProjectMember, getCommentsByTask);

module.exports = router;