// Turns an array or a comma-separated string into a clean list of unique skills.
const normalizeSkills = (input) => {
  let list = [];
  if (Array.isArray(input)) list = input;
  else if (typeof input === 'string') list = input.split(',');

  const seen = new Set();
  const result = [];
  for (const raw of list) {
    if (typeof raw !== 'string') continue;
    const skill = raw.trim();
    if (!skill || skill.length > 30) continue;
    const key = skill.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(skill);
    }
  }
  return result;
};

// Compares the student's skills with the skills an internship needs.
const calculateMatch = (userSkills = [], requiredSkills = []) => {
  if (requiredSkills.length === 0) {
    return { percentage: 0, matched: [], missing: [] };
  }
  const have = new Set(userSkills.map((s) => s.toLowerCase()));
  const matched = requiredSkills.filter((s) => have.has(s.toLowerCase()));
  const missing = requiredSkills.filter((s) => !have.has(s.toLowerCase()));
  const percentage = Math.round((matched.length / requiredSkills.length) * 100);
  return { percentage, matched, missing };
};

module.exports = { normalizeSkills, calculateMatch };
