const express = require('express');
const {
  getCourses,
  getMyCourses,
  getInstructorAnalytics,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
} = require('../controllers/courseController');
const { protect, optionalProtect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

const router = express.Router();

router.get('/', getCourses);
router.get('/instructor/mine', protect, authorize('instructor', 'admin'), getMyCourses);
router.get(
  '/instructor/analytics',
  protect,
  authorize('instructor', 'admin'),
  getInstructorAnalytics
);
router.get('/:id', optionalProtect, getCourseById);
router.post('/', protect, authorize('instructor', 'admin'), createCourse);
router.put('/:id', protect, authorize('instructor', 'admin'), updateCourse);
router.delete('/:id', protect, authorize('instructor', 'admin'), deleteCourse);

module.exports = router;
