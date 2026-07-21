const Task = require('../models/Task');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Create a task within a project
// @route   POST /api/projects/:id/tasks
// @access  Private (must be a project member)
const createTask = asyncHandler(async (req, res) => {
  const { title, description, priority, dueDate, labels, assignedTo } = req.body;

  if (!title) {
    res.status(400);
    throw new Error('Task title is required');
  }

  const task = await Task.create({
    title,
    description,
    priority,
    dueDate,
    labels,
    assignedTo: assignedTo || null,
    project: req.params.id,
    createdBy: req.user._id,
  });

  const populated = await task.populate('assignedTo', 'name email');
  res.status(201).json(populated);
});

// @desc    Get all tasks for a project
// @route   GET /api/projects/:id/tasks
// @access  Private (must be a project member)
const getTasksByProject = asyncHandler(async (req, res) => {
  const tasks = await Task.find({ project: req.params.id })
    .populate('assignedTo', 'name email')
    .populate('createdBy', 'name email')
    .sort({ createdAt: -1 });

  res.json(tasks);
});

// @desc    Get a single task by ID
// @route   GET /api/tasks/:id
// @access  Private (must be a project member)
const getTaskById = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id)
    .populate('assignedTo', 'name email')
    .populate('createdBy', 'name email');

  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }

  res.json(task);
});

// @desc    Update a task (status, priority, assignment, etc.)
// @route   PUT /api/tasks/:id
// @access  Private (must be a project member)
const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }

  const { title, description, status, priority, dueDate, labels, assignedTo } = req.body;

  task.title = title ?? task.title;
  task.description = description ?? task.description;
  task.status = status ?? task.status;
  task.priority = priority ?? task.priority;
  task.dueDate = dueDate ?? task.dueDate;
  task.labels = labels ?? task.labels;
  task.assignedTo = assignedTo ?? task.assignedTo;

  const updated = await task.save();
  const populated = await updated.populate('assignedTo', 'name email');

  res.json(populated);
});

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Private (must be a project member)
const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }

  await task.deleteOne();
  res.json({ message: 'Task deleted successfully' });
});

module.exports = {
  createTask,
  getTasksByProject,
  getTaskById,
  updateTask,
  deleteTask,
};