const Course = require('../models/Course');
const Lesson = require('../models/Lesson');
const Enrollment = require('../models/Enrollment');

// POST /api/enrollments (student)
const enrollInCourse = async (req, res, next) => {
  try {
    const { courseId } = req.body;
    const course = await Course.findById(courseId);

    if (!course) {
      const err = new Error('Course not found');
      err.statusCode = 404;
      return next(err);
    }

    if (course.status !== 'approved') {
      const err = new Error('Cannot enrol in an unapproved or blocked course');
      err.statusCode = 400;
      return next(err);
    }

    const enrollment = await Enrollment.create({
      student: req.user._id,
      course: course._id,
      completedLessons: [],
    });

    res.status(201).json({ success: true, enrollment });
  } catch (error) {
    next(error);
  }
};

// GET /api/enrollments/my (student)
const getMyEnrollments = async (req, res, next) => {
  try {
    const enrollments = await Enrollment.find({ student: req.user._id })
      .populate({
        path: 'course',
        populate: { path: 'instructor', select: 'name email' },
      })
      .sort({ createdAt: -1 });

    // Attach total lesson count and progress percentage per enrolment
    const results = await Promise.all(
      enrollments
        .filter((enr) => enr.course)
        .map(async (enr) => {
          const totalLessons = await Lesson.countDocuments({
            course: enr.course._id,
          });
          const completedCount = enr.completedLessons.length;
          const progressPercent =
            totalLessons > 0
              ? Math.round((completedCount / totalLessons) * 100)
              : 0;

          return {
            _id: enr._id,
            course: enr.course,
            completedLessons: enr.completedLessons,
            totalLessons,
            progressPercent,
            createdAt: enr.createdAt,
          };
        })
    );

    res.status(200).json({ success: true, enrollments: results });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/enrollments/:courseId/lessons/:lessonId/toggle (student)
const toggleLessonComplete = async (req, res, next) => {
  try {
    const { courseId, lessonId } = req.params;

    const enrollment = await Enrollment.findOne({
      student: req.user._id,
      course: courseId,
    });

    if (!enrollment) {
      const err = new Error('You are not enrolled in this course');
      err.statusCode = 404;
      return next(err);
    }

    const lesson = await Lesson.findOne({ _id: lessonId, course: courseId });
    if (!lesson) {
      const err = new Error('Lesson does not belong to this course');
      err.statusCode = 404;
      return next(err);
    }

    const exists = enrollment.completedLessons.some(
      (id) => String(id) === String(lessonId)
    );

    if (exists) {
      enrollment.completedLessons = enrollment.completedLessons.filter(
        (id) => String(id) !== String(lessonId)
      );
    } else {
      enrollment.completedLessons.push(lessonId);
    }

    await enrollment.save();

    const totalLessons = await Lesson.countDocuments({ course: courseId });
    const progressPercent =
      totalLessons > 0
        ? Math.round((enrollment.completedLessons.length / totalLessons) * 100)
        : 0;

    res.status(200).json({
      success: true,
      completedLessons: enrollment.completedLessons,
      totalLessons,
      progressPercent,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { enrollInCourse, getMyEnrollments, toggleLessonComplete };
