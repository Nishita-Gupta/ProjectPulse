const Project = require('../models/Project');
const asyncHandler = require('../utils/asyncHandler');

// Checks that the logged-in user is the OWNER of the project in req.params.id
// Attaches the project to req.project so controllers don't have to re-fetch it
const isProjectOwner = asyncHandler(async (req, res, next) => {
  const project = await Project.findById(req.params.id);

  if (!project) {
    res.status(404);
    throw new Error('Project not found');
  }

  if (project.owner.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Only the project owner can perform this action');
  }

  req.project = project;
  next();
});

// Checks that the logged-in user is at least a MEMBER (owner or member) of the project
const isProjectMember = asyncHandler(async (req, res, next) => {
  const project = await Project.findById(req.params.id);

  if (!project) {
    res.status(404);
    throw new Error('Project not found');
  }

  const isMember = project.members.some(
    (m) => m.user.toString() === req.user._id.toString()
  );

  if (!isMember) {
    res.status(403);
    throw new Error('You are not a member of this project');
  }

  req.project = project;
  next();
});

module.exports = { isProjectOwner, isProjectMember };