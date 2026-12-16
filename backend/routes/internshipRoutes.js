const express = require('express');
const c = require('../controllers/internshipController');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

// Fixed paths must come BEFORE "/:id"
router.get('/matches', c.getBestMatches);
router.get('/reminders', c.getReminders);

router.route('/').get(c.getInternships).post(c.createInternship);
router.patch('/:id/status', c.updateStatus);
router.route('/:id').get(c.getInternship).put(c.updateInternship).delete(c.deleteInternship);

module.exports = router;
