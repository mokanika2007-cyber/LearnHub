const mongoose = require('mongoose');

// Referenced Lesson collection linked to Course
const lessonSchema = new mongoose.Schema(
  {
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
    },
    moduleTitle: {
      type: String,
      required: [true, 'Module title is required'],
      trim: true,
    },
    title: {
      type: String,
      required: [true, 'Lesson title is required'],
      trim: true,
      minlength: [2, 'Lesson title must be at least 2 characters'],
    },
    content: {
      type: String,
      required: [true, 'Lesson content is required'],
    },
    order: {
      type: Number,
      default: 1,
      min: 1,
    },
  },
  { timestamps: true }
);

lessonSchema.index({ course: 1, order: 1 });

module.exports = mongoose.model('Lesson', lessonSchema);
