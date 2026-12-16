const MS_PER_DAY = 24 * 60 * 60 * 1000;

// Midnight (UTC) of today's calendar date, as a number.
const todayUtcMidnight = () => {
  const now = new Date();
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
};

// Whole days from today until the given date (negative if it has passed).
const daysUntil = (date) => {
  const d = new Date(date);
  const deadlineDay = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  return Math.round((deadlineDay - todayUtcMidnight()) / MS_PER_DAY);
};

module.exports = { MS_PER_DAY, todayUtcMidnight, daysUntil };
