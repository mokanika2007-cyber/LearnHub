const Course = require('../models/Course');

// GET /api/admin/courses (admin)
const getAllCoursesAdmin = async (req, res, next) => {
  try {
    const courses = await Course.find()
      .populate('instructor', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, courses });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/admin/courses/:id/status (admin)
const updateCourseStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['approved', 'blocked', 'pending'].includes(status)) {
      const err = new Error('Status must be approved, blocked, or pending');
      err.statusCode = 400;
      return next(err);
    }

    const course = await Course.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    ).populate('instructor', 'name email');

    if (!course) {
      const err = new Error('Course not found');
      err.statusCode = 404;
      return next(err);
    }

    res.status(200).json({ success: true, course });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllCoursesAdmin, updateCourseStatus };
