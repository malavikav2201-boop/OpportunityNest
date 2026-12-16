const asyncHandler = require('../utils/asyncHandler');
const createError = require('../utils/createError');
const { normalizeSkills } = require('../utils/skills');

const MAX_SKILLS = 50;

// GET /api/skills
const getSkills = asyncHandler(async (req, res) => {
  res.json({ skills: req.user.skills });
});

// POST /api/skills   body: { "skills": ["React", "Node.js"] } or "React, Node.js"
const addSkills = asyncHandler(async (req, res) => {
  const incoming = normalizeSkills(req.body.skills);
  if (incoming.length === 0) {
    throw createError(400, 'Please provide at least one valid skill (max 30 characters each)');
  }
  const merged = normalizeSkills([...req.user.skills, ...incoming]);
  if (merged.length > MAX_SKILLS) {
    throw createError(400, `You can store up to ${MAX_SKILLS} skills`);
  }
  req.user.skills = merged;
  await req.user.save();
  res.status(201).json({ skills: req.user.skills });
});

// DELETE /api/skills/:skill
const removeSkill = asyncHandler(async (req, res) => {
  const target = req.params.skill.toLowerCase();
  const remaining = req.user.skills.filter((s) => s.toLowerCase() !== target);
  if (remaining.length === req.user.skills.length) {
    throw createError(404, 'Skill not found');
  }
  req.user.skills = remaining;
  await req.user.save();
  res.json({ skills: req.user.skills });
});

module.exports = { getSkills, addSkills, removeSkill };
