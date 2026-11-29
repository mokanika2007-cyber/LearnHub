require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Course = require('./models/Course');
const Lesson = require('./models/Lesson');
const Quiz = require('./models/Quiz');
const Enrollment = require('./models/Enrollment');
const Attempt = require('./models/Attempt');

/**
 * Safe, repeatable demo seed.
 * Unlike deleteMany(), this never clears a real database.
 */
const getOrCreateUser = async (data) => {
  let user = await User.findOne({ email: data.email });
  if (!user) user = await User.create(data);
  return user;
};

const seedData = async () => {
  await connectDB();

  const admin = await getOrCreateUser({
    name: 'Admin User',
    email: 'admin@learnhub.com',
    password: 'password123',
    role: 'admin',
  });
  const instructor = await getOrCreateUser({
    name: 'Prof. Maya Rao',
    email: 'instructor@learnhub.com',
    password: 'password123',
    role: 'instructor',
  });
  const student = await getOrCreateUser({
    name: 'Alex Student',
    email: 'student@learnhub.com',
    password: 'password123',
    role: 'student',
  });

  let course = await Course.findOne({
    title: 'MERN Stack Basics',
    instructor: instructor._id,
  });

  if (!course) {
    course = await Course.create({
      title: 'MERN Stack Basics',
      description: 'Learn MongoDB, Express, React, and Node.js step by step.',
      category: 'Web Development',
      instructor: instructor._id,
      modules: [
        { title: 'Backend Foundations', order: 1 },
        { title: 'Frontend with React', order: 2 },
      ],
      status: 'approved',
    });
  }

  const lessonCount = await Lesson.countDocuments({ course: course._id });
  if (lessonCount === 0) {
    await Lesson.insertMany([
      {
        course: course._id,
        moduleTitle: 'Backend Foundations',
        title: '1. Setting Up Express & MVC',
        content: 'Express helps structure routes, controllers, and middleware cleanly using the MVC pattern.',
        order: 1,
      },
      {
        course: course._id,
        moduleTitle: 'Backend Foundations',
        title: '2. Mongoose Schemas & Validation',
        content: 'Mongoose defines schemas with required fields, enums, and relationships using ObjectId references.',
        order: 2,
      },
      {
        course: course._id,
        moduleTitle: 'Frontend with React',
        title: '3. React Context API & Routing',
        content: 'Use Context API for auth state and React Router for protected pages.',
        order: 3,
      },
    ]);
  }

  let quiz = await Quiz.findOne({ course: course._id });
  if (!quiz) {
    await Quiz.create({
      course: course._id,
      title: 'MERN Basics Quick Check',
      questions: [
        {
          questionText: 'Which library is used for MongoDB object modeling in Node.js?',
          options: ['Express', 'Mongoose', 'React Router', 'bcrypt'],
          correctOptionIndex: 1,
        },
        {
          questionText: 'Which HTTP status code indicates Unauthorized?',
          options: ['200', '401', '404', '500'],
          correctOptionIndex: 1,
        },
      ],
    });
  }

  console.log('Seed complete (existing records were preserved).');
  console.log('Demo accounts (only newly created accounts use these passwords):');
  console.log(`Admin: ${admin.email}`);
  console.log(`Instructor: ${instructor.email}`);
  console.log(`Student: ${student.email}`);

  await mongoose.disconnect();
};

seedData().catch(async (err) => {
  console.error('Seed failed:', err.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
