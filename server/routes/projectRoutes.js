const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { isProjectOwner, isProjectMember } = require('../middleware/roleMiddleware');
const {
  createProject,
  getMyProjects,
  getProjectById,
  updateProject,
  deleteProject,
  addMember,
  removeMember,
  leaveProject,
} = require('../controllers/projectController');

// all project routes require login
router.use(protect);

router.post('/', createProject);
router.get('/', getMyProjects);

router.get('/:id', isProjectMember, getProjectById);
router.put('/:id', isProjectOwner, updateProject);
router.delete('/:id', isProjectOwner, deleteProject);

router.post('/:id/members', isProjectOwner, addMember);
router.delete('/:id/members/:memberId', isProjectOwner, removeMember);

router.post('/:id/leave', isProjectMember, leaveProject);

module.exports = router;