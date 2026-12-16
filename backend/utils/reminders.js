const Internship = require('../models/Internship');
const { MS_PER_DAY, todayUtcMidnight, daysUntil } = require('./dates');

// Finds internships that are still "Saved" (not applied yet) with a near or missed deadline.
const getDeadlineReminders = async (userId, days = 7) => {
  const start = todayUtcMidnight();
  const end = start + (days + 1) * MS_PER_DAY;

  const [upcoming, overdue] = await Promise.all([
    Internship.find({
      user: userId,
      status: 'Saved',
      deadline: { $gte: new Date(start), $lt: new Date(end) },
    }).sort({ deadline: 1 }),
    Internship.find({
      user: userId,
      status: 'Saved',
      deadline: { $lt: new Date(start) },
    }).sort({ deadline: -1 }),
  ]);

  const format = (doc) => ({ ...doc.toObject(), daysLeft: daysUntil(doc.deadline) });

  return {
    days,
    upcoming: upcoming.map(format),
    overdue: overdue.map(format),
  };
};

module.exports = { getDeadlineReminders };
