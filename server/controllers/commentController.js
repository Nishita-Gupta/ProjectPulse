const Comment = require('../models/Comment');
const Task = require('../models/Task');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Add a comment to a task
// @route   POST /api/tasks/:id/comments
// @access  Private (must be a project member — checked via isTaskProjectMember)
const addComment = asyncHandler(async (req, res) => {
  const { message } = req.body;

  if (!message || !message.trim()) {
    res.status(400);
    throw new Error('Comment message is required');
  }

  const task = await Task.findById(req.params.id);
  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }

  const comment = await Comment.create({
    message,
    task: req.params.id,
    author: req.user._id,
  });

  const populated = await comment.populate('author', 'name email');
  res.status(201).json(populated);
});

// @desc    Get all comments for a task
// @route   GET /api/tasks/:id/comments
// @access  Private (must be a project member)
const getCommentsByTask = asyncHandler(async (req, res) => {
  const comments = await Comment.find({ task: req.params.id })
    .populate('author', 'name email')
    .sort({ createdAt: 1 }); // oldest first, like a chat thread

  res.json(comments);
});

// @desc    Delete a comment (author only)
// @route   DELETE /api/comments/:commentId
// @access  Private (author only)
const deleteComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.commentId);

  if (!comment) {
    res.status(404);
    throw new Error('Comment not found');
  }

  if (comment.author.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('You can only delete your own comments');
  }

  await comment.deleteOne();
  res.json({ message: 'Comment deleted successfully' });
});

module.exports = { addComment, getCommentsByTask, deleteComment };