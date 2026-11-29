
const express = require('express');

const {
  addLesson,
  deleteLesson,
  getLessonsByCourse,
  completeLesson
} = require('../controllers/lessonController');

const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

const router = express.Router();

// Instructor/Admin: Add lesson
router.post('/', protect, authorize('instructor', 'admin'), addLesson);

// Student: Get course lessons
router.get('/course/:courseId', protect, getLessonsByCourse);

// Student: Mark lesson completed
router.post('/:id/complete', protect, authorize('student'), completeLesson);

// Instructor/Admin: Delete lesson
router.delete('/:id', protect, authorize('instructor', 'admin'), deleteLesson);

module.exports = router;
