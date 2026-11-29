const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Quiz = require('../models/Quiz');
const Attempt = require('../models/Attempt');

// POST /api/quizzes (instructor - create or replace quiz for a course)
const createOrUpdateQuiz = async (req, res, next) => {
  try {
    const { courseId, title, questions } = req.body;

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

    const existingQuiz = await Quiz.findOne({ course: courseId });
    if (existingQuiz) {
      existingQuiz.title = title;
      existingQuiz.questions = questions;
      await existingQuiz.save();
      return res.status(200).json({ success: true, quiz: existingQuiz });
    }

    const quiz = await Quiz.create({
      course: courseId,
      title,
      questions,
    });

    res.status(201).json({ success: true, quiz });
  } catch (error) {
    next(error);
  }
};

// GET /api/quizzes/course/:courseId (protected)
const getQuizByCourse = async (req, res, next) => {
  try {
    const quiz = await Quiz.findOne({ course: req.params.courseId });
    if (!quiz) {
      const err = new Error('Quiz not found for this course');
      err.statusCode = 404;
      return next(err);
    }

    if (req.user.role === 'student') {
      const enrollment = await Enrollment.findOne({
        student: req.user._id,
        course: req.params.courseId,
      });
      if (!enrollment) {
        const err = new Error('Enrol in this course to access its quiz');
        err.statusCode = 403;
        return next(err);
      }
    } else if (req.user.role === 'instructor') {
      const course = await Course.findById(req.params.courseId).select('instructor');
      if (!course || String(course.instructor) !== String(req.user._id)) {
        const err = new Error('You do not own this course');
        err.statusCode = 403;
        return next(err);
      }
    }

    // Hide correct answers from students
    if (req.user.role === 'student') {
      const safeQuiz = {
        _id: quiz._id,
        course: quiz.course,
        title: quiz.title,
        questions: quiz.questions.map((q) => ({
          _id: q._id,
          questionText: q.questionText,
          options: q.options,
        })),
      };
      return res.status(200).json({ success: true, quiz: safeQuiz });
    }

    res.status(200).json({ success: true, quiz });
  } catch (error) {
    next(error);
  }
};

// POST /api/quizzes/:courseId/submit (student - auto-grade & store attempt)
const submitQuizAttempt = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const { answers } = req.body;

    const enrollment = await Enrollment.findOne({
      student: req.user._id,
      course: courseId,
    });
    if (!enrollment) {
      const err = new Error('You must enrol in the course before taking the quiz');
      err.statusCode = 403;
      return next(err);
    }

    const quiz = await Quiz.findOne({ course: courseId });
    if (!quiz) {
      const err = new Error('Quiz not found for this course');
      err.statusCode = 404;
      return next(err);
    }

    if (!Array.isArray(answers) || answers.length !== quiz.questions.length) {
      const err = new Error('Please answer all quiz questions');
      err.statusCode = 400;
      return next(err);
    }

    const normalizedAnswers = answers.map(Number);
    const invalidAnswer = normalizedAnswers.some(
      (answer, index) =>
        !Number.isInteger(answer) ||
        answer < 0 ||
        answer >= quiz.questions[index].options.length
    );
    if (invalidAnswer) {
      const err = new Error('Each answer must be a valid option index');
      err.statusCode = 400;
      return next(err);
    }

    let correctCount = 0;
    quiz.questions.forEach((question, index) => {
      if (normalizedAnswers[index] === question.correctOptionIndex) {
        correctCount += 1;
      }
    });

    const totalQuestions = quiz.questions.length;
    const scorePercent = Math.round((correctCount / totalQuestions) * 100);

    const attempt = await Attempt.create({
      student: req.user._id,
      quiz: quiz._id,
      course: courseId,
      answers: normalizedAnswers,
      correctCount,
      totalQuestions,
      scorePercent,
    });

    res.status(201).json({ success: true, attempt });
  } catch (error) {
    next(error);
  }
};

// GET /api/quizzes/:courseId/attempts/my (student)
const getMyAttempts = async (req, res, next) => {
  try {
    const attempts = await Attempt.find({
      student: req.user._id,
      course: req.params.courseId,
    }).sort({ createdAt: -1 });

    res.status(200).json({ success: true, attempts });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrUpdateQuiz,
  getQuizByCourse,
  submitQuizAttempt,
  getMyAttempts,
};
