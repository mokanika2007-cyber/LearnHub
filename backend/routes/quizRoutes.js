const express = require('express');
const {
  createOrUpdateQuiz,
  getQuizByCourse,
  submitQuizAttempt,
  getMyAttempts,
} = require('../controllers/quizController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

const router = express.Router();

router.post('/', protect, authorize('instructor', 'admin'), createOrUpdateQuiz);
router.get('/course/:courseId', protect, getQuizByCourse);
router.post('/:courseId/submit', protect, authorize('student'), submitQuizAttempt);
router.get('/:courseId/attempts/my', protect, authorize('student'), getMyAttempts);

module.exports = router;
