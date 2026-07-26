const express = require('express');
const router = express.Router({ mergeParams: true });
const { protect } = require('../middleware/authMiddleware');
const { isProjectMember } = require('../middleware/roleMiddleware');
const { getProjectAnalytics } = require('../controllers/analyticsController');

router.use(protect);

router.get('/', isProjectMember, getProjectAnalytics);

module.exports = router;