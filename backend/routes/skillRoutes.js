const express = require('express');
const { getSkills, addSkills, removeSkill } = require('../controllers/skillController');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

router.get('/', getSkills);
router.post('/', addSkills);
router.delete('/:skill', removeSkill);

module.exports = router;
