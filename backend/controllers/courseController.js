const Course = require('../models/Course');
const Lesson = require('../models/Lesson');
const Enrollment = require('../models/Enrollment');
const Quiz = require('../models/Quiz');
const Attempt = require('../models/Attempt');

// GET /api/courses (public - approved courses only)
const getCourses = async (req, res, next) => {
  try {
    const { search, category } = req.query;
    const filter = { status: 'approved' };

    if (category && category !== 'All') {
      filter.category = category;
    }
    if (search) {
      filter.title = { $regex: search, $options: 'i' };
    }

    const courses = await Course.find(filter)
      .populate('instructor', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, courses });
  } catch (error) {
    next(error);
  }
};

// GET /api/courses/instructor/mine (instructor - own courses)
const getMyCourses = async (req, res, next) => {
  try {
    const courses = await Course.find({ instructor: req.user._id }).sort({
      createdAt: -1,
    });
    res.status(200).json({ success: true, courses });
  } catch (error) {
    next(error);
  }
};

// GET /api/courses/instructor/analytics (instructor - aggregation pipeline)
const getInstructorAnalytics = async (req, res, next) => {
  try {
    const courses = await Course.find({ instructor: req.user._id }).select(
      '_id title category status'
    );
    const courseIds = courses.map((c) => c._id);

    const [enrollmentStats, quizStats] = await Promise.all([
      Enrollment.aggregate([
        { $match: { course: { $in: courseIds } } },
        {
          $group: {
            _id: '$course',
            enrolmentCount: { $sum: 1 },
          },
        },
      ]),
      Attempt.aggregate([
        { $match: { course: { $in: courseIds } } },
        {
          $group: {
            _id: '$course',
            averageQuizScore: { $avg: '$scorePercent' },
            totalAttempts: { $sum: 1 },
          },
        },
      ]),
    ]);

    const enrollmentMap = new Map(
      enrollmentStats.map((item) => [String(item._id), item.enrolmentCount])
    );
    const quizMap = new Map(
      quizStats.map((item) => [
        String(item._id),
        {
          averageQuizScore: Math.round(item.averageQuizScore * 10) / 10,
          totalAttempts: item.totalAttempts,
        },
      ])
    );

    const analytics = courses.map((course) => {
      const id = String(course._id);
      const quizInfo = quizMap.get(id) || {
        averageQuizScore: 0,
        totalAttempts: 0,
      };
      return {
        courseId: course._id,
        title: course.title,
        category: course.category,
        status: course.status,
        enrolments: enrollmentMap.get(id) || 0,
        averageQuizScore: quizInfo.averageQuizScore,
        totalAttempts: quizInfo.totalAttempts,
      };
    });

    res.status(200).json({ success: true, analytics });
  } catch (error) {
    next(error);
  }
};

// GET /api/courses/:id
const getCourseById = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id).populate(
      'instructor',
      'name email'
    );

    if (!course) {
      const err = new Error('Course not found');
      err.statusCode = 404;
      return next(err);
    }

    const canPreview =
      req.user &&
      (req.user.role === 'admin' ||
        String(course.instructor?._id || course.instructor) === String(req.user._id));

    if (course.status !== 'approved' && !canPreview) {
      const err = new Error('This course is not available');
      err.statusCode = 404;
      return next(err);
    }

    const lessons = await Lesson.find({ course: course._id }).sort({ order: 1 });
    const quiz = await Quiz.findOne({ course: course._id }).select('_id title');

    res.status(200).json({
      success: true,
      course,
      lessons,
      hasQuiz: Boolean(quiz),
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/courses (instructor)
const createCourse = async (req, res, next) => {
  try {
    const { title, description, category, modules } = req.body;

    const course = await Course.create({
      title,
      description,
      category,
      modules: Array.isArray(modules) ? modules : [],
      instructor: req.user._id,
      status: 'pending',
    });

    res.status(201).json({ success: true, course });
  } catch (error) {
    next(error);
  }
};

// PUT /api/courses/:id (instructor owner or admin)
const updateCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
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

    const { title, description, category, modules } = req.body;
    if (title !== undefined) course.title = title;
    if (description !== undefined) course.description = description;
    if (category !== undefined) course.category = category;
    if (Array.isArray(modules)) course.modules = modules;

    await course.save();
    res.status(200).json({ success: true, course });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/courses/:id (instructor owner or admin)
const deleteCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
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

    await Promise.all([
      Lesson.deleteMany({ course: course._id }),
      Enrollment.deleteMany({ course: course._id }),
      Quiz.deleteMany({ course: course._id }),
      Attempt.deleteMany({ course: course._id }),
      course.deleteOne(),
    ]);

    res.status(200).json({ success: true, message: 'Course deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCourses,
  getMyCourses,
  getInstructorAnalytics,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
};
