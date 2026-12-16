const Internship = require('../models/Internship');
const asyncHandler = require('../utils/asyncHandler');
const createError = require('../utils/createError');
const { STATUSES, WORK_TYPES } = require('../utils/constants');
const { normalizeSkills, calculateMatch } = require('../utils/skills');
const { getDeadlineReminders } = require('../utils/reminders');

const ALLOWED_FIELDS = [
  'company', 'role', 'location', 'type', 'stipend',
  'link', 'requiredSkills', 'deadline', 'status', 'notes',
];
const SORTABLE = ['createdAt', 'deadline', 'company', 'stipend'];

// Keeps only the fields a student is allowed to set.
const pickFields = (body) => {
  const data = {};
  ALLOWED_FIELDS.forEach((field) => {
    if (body[field] !== undefined) data[field] = body[field];
  });
  if (data.requiredSkills !== undefined) {
    data.requiredSkills = normalizeSkills(data.requiredSkills);
  }
  if (data.deadline === '') data.deadline = null;
  return data;
};

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Adds the skill-match result to an internship.
const withMatch = (doc, userSkills) => ({
  ...doc.toObject(),
  match: calculateMatch(userSkills, doc.requiredSkills),
});

const findOwned = async (id, userId) => {
  const internship = await Internship.findOne({ _id: id, user: userId });
  if (!internship) throw createError(404, 'Internship not found');
  return internship;
};

// POST /api/internships
const createInternship = asyncHandler(async (req, res) => {
  const internship = await Internship.create({ ...pickFields(req.body), user: req.user._id });
  res.status(201).json({ internship: withMatch(internship, req.user.skills) });
});

// GET /api/internships?search=&status=&type=&skill=&sortBy=&order=&page=&limit=
const getInternships = asyncHandler(async (req, res) => {
  const { search, status, type, skill, sortBy = 'createdAt', order = 'desc' } = req.query;
  const filter = { user: req.user._id };

  if (status) {
    if (!STATUSES.includes(String(status))) {
      throw createError(400, `Status must be one of: ${STATUSES.join(', ')}`);
    }
    filter.status = String(status);
  }
  if (type) {
    if (!WORK_TYPES.includes(String(type))) {
      throw createError(400, `Type must be one of: ${WORK_TYPES.join(', ')}`);
    }
    filter.type = String(type);
  }
  if (search) {
    const regex = new RegExp(escapeRegex(String(search)), 'i');
    filter.$or = [{ company: regex }, { role: regex }, { location: regex }];
  }
  if (skill) {
    filter.requiredSkills = new RegExp(`^${escapeRegex(String(skill))}$`, 'i');
  }

  const sortField = SORTABLE.includes(String(sortBy)) ? String(sortBy) : 'createdAt';
  const sortOrder = String(order) === 'asc' ? 1 : -1;
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);

  const [total, docs] = await Promise.all([
    Internship.countDocuments(filter),
    Internship.find(filter)
      .sort({ [sortField]: sortOrder })
      .skip((page - 1) * limit)
      .limit(limit),
  ]);

  res.json({
    internships: docs.map((d) => withMatch(d, req.user.skills)),
    total,
    page,
    pages: Math.max(Math.ceil(total / limit), 1),
  });
});

// GET /api/internships/matches  -> best skill matches first
const getBestMatches = asyncHandler(async (req, res) => {
  const docs = await Internship.find({ user: req.user._id, status: { $in: ['Saved', 'Applied'] } });
  const matches = docs
    .map((d) => withMatch(d, req.user.skills))
    .sort((a, b) => b.match.percentage - a.match.percentage);
  res.json({ internships: matches });
});

// GET /api/internships/reminders?days=7
const getReminders = asyncHandler(async (req, res) => {
  const days = Math.min(Math.max(parseInt(req.query.days, 10) || 7, 1), 60);
  res.json(await getDeadlineReminders(req.user._id, days));
});

// GET /api/internships/:id
const getInternship = asyncHandler(async (req, res) => {
  const internship = await findOwned(req.params.id, req.user._id);
  res.json({ internship: withMatch(internship, req.user.skills) });
});

// PUT /api/internships/:id
const updateInternship = asyncHandler(async (req, res) => {
  const internship = await findOwned(req.params.id, req.user._id);
  internship.set(pickFields(req.body));
  await internship.save(); // save() runs the schema validators
  res.json({ internship: withMatch(internship, req.user.skills) });
});

// PATCH /api/internships/:id/status   body: { "status": "Applied" }
const updateStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!STATUSES.includes(status)) {
    throw createError(400, `Status must be one of: ${STATUSES.join(', ')}`);
  }
  const internship = await findOwned(req.params.id, req.user._id);
  internship.status = status;
  await internship.save();
  res.json({ internship: withMatch(internship, req.user.skills) });
});

// DELETE /api/internships/:id
const deleteInternship = asyncHandler(async (req, res) => {
  const internship = await findOwned(req.params.id, req.user._id);
  await internship.deleteOne();
  res.json({ message: 'Internship deleted', id: internship._id });
});

module.exports = {
  createInternship, getInternships, getBestMatches, getReminders,
  getInternship, updateInternship, updateStatus, deleteInternship,
};
