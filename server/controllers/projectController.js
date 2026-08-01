const Project = require('../models/Project');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Create a new project
// @route   POST /api/projects
// @access  Private
const createProject = asyncHandler(async (req, res) => {
  const { title, description, visibility } = req.body;

  if (!title || !title.trim()) {
    res.status(400);
    throw new Error('Project title is required');
  }

  const project = await Project.create({
    title,
    description,
    visibility,
    owner: req.user._id,
    members: [{ user: req.user._id, role: 'owner' }],
  });

  // keep the user's projects array in sync
  await User.findByIdAndUpdate(req.user._id, {
    $push: { projects: project._id },
  });

  res.status(201).json(project);
});

// @desc    Get all projects the logged-in user belongs to
// @route   GET /api/projects
// @access  Private
const getMyProjects = asyncHandler(async (req, res) => {
  const projects = await Project.find({
    'members.user': req.user._id,
  })
    .populate('owner', 'name email')
    .populate('members.user', 'name email')
    .sort({ createdAt: -1 });

  res.json(projects);
});

// @desc    Get a single project by ID
// @route   GET /api/projects/:id
// @access  Private (must be a member)
const getProjectById = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id)
    .populate('owner', 'name email')
    .populate('members.user', 'name email');

  res.json(project);
});

// @desc    Update project details (title, description, visibility)
// @route   PUT /api/projects/:id
// @access  Private (owner only)
const updateProject = asyncHandler(async (req, res) => {
  const { title, description, visibility } = req.body;

  const project = req.project; // attached by isProjectOwner middleware

  project.title = title ?? project.title;
  project.description = description ?? project.description;
  project.visibility = visibility ?? project.visibility;

  const updated = await project.save();
  res.json(updated);
});

// @desc    Delete a project
// @route   DELETE /api/projects/:id
// @access  Private (owner only)
const deleteProject = asyncHandler(async (req, res) => {
  const project = req.project;

  // remove project reference from all members' user documents
  await User.updateMany(
    { _id: { $in: project.members.map((m) => m.user) } },
    { $pull: { projects: project._id } }
  );

  await project.deleteOne();
  res.json({ message: 'Project deleted successfully' });
});

// @desc    Invite (add) a member to the project by email
// @route   POST /api/projects/:id/members
// @access  Private (owner only)
const addMember = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const project = req.project;

  const userToAdd = await User.findOne({ email });
  if (!userToAdd) {
    res.status(404);
    throw new Error('No user found with this email');
  }

  const alreadyMember = project.members.some(
    (m) => m.user.toString() === userToAdd._id.toString()
  );
  if (alreadyMember) {
    res.status(400);
    throw new Error('User is already a member of this project');
  }

  project.members.push({ user: userToAdd._id, role: 'member' });
  await project.save();

  await User.findByIdAndUpdate(userToAdd._id, {
    $push: { projects: project._id },
  });

  const updated = await Project.findById(project._id).populate(
    'members.user',
    'name email'
  );

  res.json(updated);
});

// @desc    Remove a member from the project
// @route   DELETE /api/projects/:id/members/:memberId
// @access  Private (owner only)
const removeMember = asyncHandler(async (req, res) => {
  const project = req.project;
  const { memberId } = req.params;

  if (memberId === project.owner.toString()) {
    res.status(400);
    throw new Error('Cannot remove the project owner');
  }

  project.members = project.members.filter(
    (m) => m.user.toString() !== memberId
  );
  await project.save();

  await User.findByIdAndUpdate(memberId, {
    $pull: { projects: project._id },
  });

  res.json({ message: 'Member removed successfully' });
});

// @desc    Leave a project (member removes themselves)
// @route   POST /api/projects/:id/leave
// @access  Private (member, not owner)
const leaveProject = asyncHandler(async (req, res) => {
  const project = req.project; // attached by isProjectMember middleware

  if (project.owner.toString() === req.user._id.toString()) {
    res.status(400);
    throw new Error('Owner cannot leave the project. Delete it instead.');
  }

  project.members = project.members.filter(
    (m) => m.user.toString() !== req.user._id.toString()
  );
  await project.save();

  await User.findByIdAndUpdate(req.user._id, {
    $pull: { projects: project._id },
  });

  res.json({ message: 'You have left the project' });
});

module.exports = {
  createProject,
  getMyProjects,
  getProjectById,
  updateProject,
  deleteProject,
  addMember,
  removeMember,
  leaveProject,
};