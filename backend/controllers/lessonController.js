const Course = require('../models/Course');
const Lesson = require('../models/Lesson');

// POST /api/lessons (instructor)
const addLesson = async (req, res, next) => {
  try {
    const { courseId, moduleTitle, title, content, order } = req.body;

    const course = await Course.findById(courseId);
    if (!course) {
      const err = new Error('Course not found');
      err.statusCode = 404;
      return next(err);
    }

    if (
      String(course.instructor) !== String(req.user._id) &&
      req.user.role !== 'admin'
    ) {
      const err = new Error('Forbidden: you do not own this course');
      err.statusCode = 403;
      return next(err);
    }

    const lesson = await Lesson.create({
      course: course._id,
      moduleTitle: moduleTitle || 'Module 1',
      title,
      content,
      order: order || 1,
    });

    res.status(201).json({ success: true, lesson });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/lessons/:id (instructor)
const deleteLesson = async (req, res, next) => {
  try {
    const lesson = await Lesson.findById(req.params.id);
    if (!lesson) {
      const err = new Error('Lesson not found');
      err.statusCode = 404;
      return next(err);
    }

    const course = await Course.findById(lesson.course);
    if (
      course &&
      String(course.instructor) !== String(req.user._id) &&
      req.user.role !== 'admin'
    ) {
      const err = new Error('Forbidden: you do not own this course');
      err.statusCode = 403;
      return next(err);
    }

    await lesson.deleteOne();
    res.status(200).json({ success: true, message: 'Lesson deleted' });
  } catch (error) {
    next(error);
  }
};

// GET /api/lessons/course/:courseId
const getLessonsByCourse = async (req, res, next) => {
  try {
    const lessons = await Lesson.find({
      course: req.params.courseId
    }).sort({ order: 1 });

    res.status(200).json({
      success: true,
      lessons
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/lessons/:id/complete
const completeLesson = async (req, res, next) => {
  try {
    const lesson = await Lesson.findById(req.params.id);

    if (!lesson) {
      const err = new Error('Lesson not found');
      err.statusCode = 404;
      return next(err);
    }

    const Enrollment = require('../models/Enrollment');

    const enrollment = await Enrollment.findOne({
      student: req.user._id,
      course: lesson.course
    });

    if (!enrollment) {
      const err = new Error('You must enroll in this course');
      err.statusCode = 403;
      return next(err);
    }

    if (!enrollment.completedLessons.includes(lesson._id)) {
      enrollment.completedLessons.push(lesson._id);
      await enrollment.save();
    }

    res.status(200).json({
      success: true,
      message: 'Lesson marked as completed'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addLesson,
  deleteLesson,
  getLessonsByCourse,
  completeLesson
};