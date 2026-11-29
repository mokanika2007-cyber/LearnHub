const express = require('express');
const {
  getAllCoursesAdmin,
  updateCourseStatus,
} = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(protect, authorize('admin'));
router.get('/courses', getAllCoursesAdmin);
router.patch('/courses/:id/status', updateCourseStatus);

module.exports = router;
