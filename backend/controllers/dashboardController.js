const Internship = require('../models/Internship');
const asyncHandler = require('../utils/asyncHandler');
const { STATUSES } = require('../utils/constants');
const { calculateMatch } = require('../utils/skills');
const { getDeadlineReminders } = require('../utils/reminders');

// GET /api/dashboard
const getDashboard = asyncHandler(async (req, res) => {
  const internships = await Internship.find({ user: req.user._id }).sort({ createdAt: -1 });

  const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  internships.forEach((i) => { byStatus[i.status] += 1; });

  const total = internships.length;
  const applicationsSent = total - byStatus.Saved;
  const successRate = applicationsSent > 0 ? Math.round((byStatus.Offer / applicationsSent) * 100) : 0;

  const reminders = await getDeadlineReminders(req.user._id, 7);

  const topMatches = internships
    .filter((i) => ['Saved', 'Applied'].includes(i.status))
    .map((i) => ({
      id: i._id,
      company: i.company,
      role: i.role,
      match: calculateMatch(req.user.skills, i.requiredSkills),
    }))
    .filter((i) => i.match.percentage > 0)
    .sort((a, b) => b.match.percentage - a.match.percentage)
    .slice(0, 3);

  res.json({
    stats: { total, byStatus, applicationsSent, successRate, skillsCount: req.user.skills.length },
    reminders: {
      upcomingCount: reminders.upcoming.length,
      overdueCount: reminders.overdue.length,
      upcoming: reminders.upcoming.slice(0, 5),
    },
    topMatches,
    recent: internships.slice(0, 5),
  });
});

module.exports = { getDashboard };
