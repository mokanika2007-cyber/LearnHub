const express = require('express');
const {
  enrollInCourse,
  getMyEnrollments,
  toggleLessonComplete,
} = require('../controllers/enrollmentController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

const router = express.Router();

router.post('/', protect, authorize('student'), enrollInCourse);
router.get('/my', protect, authorize('student'), getMyEnrollments);
router.patch(
  '/:courseId/lessons/:lessonId/toggle',
  protect,
  authorize('student'),
  toggleLessonComplete
);

module.exports = router;
