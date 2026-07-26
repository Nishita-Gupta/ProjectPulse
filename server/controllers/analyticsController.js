const mongoose = require('mongoose');
const Task = require('../models/Task');
const Comment = require('../models/Comment');
const asyncHandler = require('../utils/asyncHandler');

// Helper to build the last N days/months as zero-filled buckets,
// so charts don't have gaps on days/months with no completed tasks
const getLastNDays = (n) => {
  const days = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().slice(0, 10)); // YYYY-MM-DD
  }
  return days;
};

const getLastNMonths = (n) => {
  const months = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    months.push(d.toISOString().slice(0, 7)); // YYYY-MM
  }
  return months;
};

// @desc    Get full analytics for a project
// @route   GET /api/projects/:id/analytics
// @access  Private (must be a project member)
const getProjectAnalytics = asyncHandler(async (req, res) => {
  const projectId = new mongoose.Types.ObjectId(req.params.id);

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const fourteenDaysAgo = new Date();
  fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);

  // Run all independent aggregations in parallel for speed
  const [
    statusCounts,
    weeklyRaw,
    monthlyRaw,
    teamContribution,
    activeDaysResult,
    thisWeekCount,
    lastWeekCount,
    recentCompletedTasks,
    projectTaskIds,
  ] = await Promise.all([
    // 1. Task status breakdown (todo / in-progress / completed counts)
    Task.aggregate([
      { $match: { project: projectId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),

    // 2. Tasks completed per day, last 7 days
    Task.aggregate([
      {
        $match: {
          project: projectId,
          status: 'completed',
          completedAt: { $gte: sevenDaysAgo },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$completedAt' } },
          count: { $sum: 1 },
        },
      },
    ]),

    // 3. Tasks completed per month, last 6 months
    Task.aggregate([
      {
        $match: {
          project: projectId,
          status: 'completed',
          completedAt: { $gte: sixMonthsAgo },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$completedAt' } },
          count: { $sum: 1 },
        },
      },
    ]),

    // 4. Team contribution: tasks completed per assigned member
    // $lookup joins the User collection, similar to what populate() does,
    // but works inside the aggregation pipeline itself
    Task.aggregate([
      { $match: { project: projectId, assignedTo: { $ne: null } } },
      {
        $group: {
          _id: '$assignedTo',
          totalAssigned: { $sum: 1 },
          completed: {
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] },
          },
        },
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user',
        },
      },
      { $unwind: '$user' },
      {
        $project: {
          name: '$user.name',
          totalAssigned: 1,
          completed: 1,
        },
      },
    ]),

    // 5. Distinct days on which any task was completed (all-time, for "active days")
    Task.aggregate([
      { $match: { project: projectId, status: 'completed' } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$completedAt' } },
        },
      },
      { $count: 'activeDays' },
    ]),

    // 6. Completed count this week (for weekly growth %)
    Task.countDocuments({
      project: projectId,
      status: 'completed',
      completedAt: { $gte: sevenDaysAgo },
    }),

    // 7. Completed count the week before that
    Task.countDocuments({
      project: projectId,
      status: 'completed',
      completedAt: { $gte: fourteenDaysAgo, $lt: sevenDaysAgo },
    }),

    // 8. Recent completed tasks (for activity feed)
    Task.find({ project: projectId, status: 'completed' })
      .sort({ completedAt: -1 })
      .limit(5)
      .populate('assignedTo', 'name'),

    // 9. All task IDs in this project (needed to find comments, since
    // Comment only references Task, not Project directly)
    Task.find({ project: projectId }).select('_id'),
  ]);

  // Recent comments (fetched separately since we needed projectTaskIds first)
  const taskIds = projectTaskIds.map((t) => t._id);
  const recentComments = await Comment.find({ task: { $in: taskIds } })
    .sort({ createdAt: -1 })
    .limit(5)
    .populate('author', 'name')
    .populate('task', 'title');

  // --- Assemble status counts ---
  const statusMap = { todo: 0, 'in-progress': 0, completed: 0 };
  statusCounts.forEach((s) => {
    statusMap[s._id] = s.count;
  });
  const totalTasks = statusMap.todo + statusMap['in-progress'] + statusMap.completed;
  const completionRate =
    totalTasks === 0 ? 0 : Math.round((statusMap.completed / totalTasks) * 100);

  // --- Zero-fill weekly/monthly charts so there are no gaps ---
  const weeklyMap = {};
  weeklyRaw.forEach((w) => {
    weeklyMap[w._id] = w.count;
  });
  const weeklyActivity = getLastNDays(7).map((date) => ({
    date,
    completed: weeklyMap[date] || 0,
  }));

  const monthlyMap = {};
  monthlyRaw.forEach((m) => {
    monthlyMap[m._id] = m.count;
  });
  const monthlyActivity = getLastNMonths(6).map((month) => ({
    month,
    completed: monthlyMap[month] || 0,
  }));

  // --- Derived metrics ---
  const activeDays = activeDaysResult[0]?.activeDays || 0;

  const weeklyGrowth =
    lastWeekCount === 0
      ? thisWeekCount > 0
        ? 100
        : 0
      : Math.round(((thisWeekCount - lastWeekCount) / lastWeekCount) * 100);

  // Simple, explainable composite score: half completion rate,
  // half recent momentum (this week's completions relative to total tasks)
  const momentumFactor =
    totalTasks === 0 ? 0 : Math.min(100, Math.round((thisWeekCount / totalTasks) * 100));
  const productivityScore = Math.round(completionRate * 0.6 + momentumFactor * 0.4);

  // --- Recent activity feed: merge completed tasks + comments, sort by time ---
  const activityFeed = [
    ...recentCompletedTasks.map((t) => ({
      type: 'task_completed',
      message: `"${t.title}" was marked completed`,
      user: t.assignedTo?.name || 'Unassigned',
      timestamp: t.completedAt,
    })),
    ...recentComments.map((c) => ({
      type: 'comment_added',
      message: `${c.author.name} commented on "${c.task?.title || 'a task'}"`,
      user: c.author.name,
      timestamp: c.createdAt,
    })),
  ]
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, 10);

  res.json({
    summary: {
      totalTasks,
      completedTasks: statusMap.completed,
      todoTasks: statusMap.todo,
      inProgressTasks: statusMap['in-progress'],
      completionRate,
      activeDays,
      weeklyGrowth,
      productivityScore,
      completedThisWeek: thisWeekCount,
    },
    weeklyActivity,
    monthlyActivity,
    teamContribution,
    activityFeed,
  });
});

module.exports = { getProjectAnalytics };