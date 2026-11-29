import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function InstructorDashboardPage() {
  const { authFetch } = useAuth();

  const [courses, setCourses] = useState([]);
  const [analytics, setAnalytics] = useState([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // Create course form
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Web Development');
  const [modulesText, setModulesText] = useState('Module 1, Module 2');

  // Add lesson form
  const [lessonCourseId, setLessonCourseId] = useState('');
  const [moduleTitle, setModuleTitle] = useState('Module 1');
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonContent, setLessonContent] = useState('');
  const [lessonOrder, setLessonOrder] = useState(1);

  // Create quiz form (simple 1-question or add more)
  const [quizCourseId, setQuizCourseId] = useState('');
  const [quizTitle, setQuizTitle] = useState('');
  const [questions, setQuestions] = useState([
    {
      questionText: '',
      optionsText: 'Option A, Option B, Option C, Option D',
      correctOptionIndex: 0,
    },
  ]);

  const loadDashboard = async () => {
    setError('');
    try {
      const [coursesRes, analyticsRes] = await Promise.all([
        authFetch('/api/courses/instructor/mine'),
        authFetch('/api/courses/instructor/analytics'),
      ]);
      const coursesData = await coursesRes.json();
      const analyticsData = await analyticsRes.json();

      if (coursesRes.ok) {
        setCourses(coursesData.courses);
        if (coursesData.courses.length > 0 && !lessonCourseId) {
          setLessonCourseId(coursesData.courses[0]._id);
          setQuizCourseId(coursesData.courses[0]._id);
        }
      }
      if (analyticsRes.ok) {
        setAnalytics(analyticsData.analytics);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const modules = modulesText
        .split(',')
        .map((m) => m.trim())
        .filter(Boolean)
        .map((m, idx) => ({ title: m, order: idx + 1 }));

      const res = await authFetch('/api/courses', {
        method: 'POST',
        body: JSON.stringify({ title, description, category, modules }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Could not create course');

      setMessage('Course created! Waiting for admin approval.');
      setTitle('');
      setDescription('');
      await loadDashboard();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteCourse = async (courseId) => {
    setError('');
    setMessage('');
    try {
      const res = await authFetch(`/api/courses/${courseId}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Delete failed');
      setMessage('Course deleted.');
      await loadDashboard();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAddLesson = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const res = await authFetch('/api/lessons', {
        method: 'POST',
        body: JSON.stringify({
          courseId: lessonCourseId,
          moduleTitle,
          title: lessonTitle,
          content: lessonContent,
          order: Number(lessonOrder),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Could not add lesson');

      setMessage('Lesson added!');
      setLessonTitle('');
      setLessonContent('');
      setLessonOrder((prev) => Number(prev) + 1);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSaveQuiz = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const formattedQuestions = questions.map((q) => ({
        questionText: q.questionText,
        options: q.optionsText
          .split(',')
          .map((opt) => opt.trim())
          .filter(Boolean),
        correctOptionIndex: Number(q.correctOptionIndex),
      }));

      const res = await authFetch('/api/quizzes', {
        method: 'POST',
        body: JSON.stringify({
          courseId: quizCourseId,
          title: quizTitle,
          questions: formattedQuestions,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Could not save quiz');

      setMessage('Quiz saved successfully!');
      setQuizTitle('');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h1>Instructor Dashboard</h1>
      {error && <div className="error-msg">{error}</div>}
      {message && <div className="success-msg">{message}</div>}

      <div className="card">
        <h2>Instructor Analytics (Aggregation)</h2>
        {analytics.length === 0 ? (
          <p className="muted">No analytics yet. Create a course first.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Course</th>
                <th>Status</th>
                <th>Enrolments</th>
                <th>Avg Quiz Score</th>
                <th>Quiz Attempts</th>
              </tr>
            </thead>
            <tbody>
              {analytics.map((row) => (
                <tr key={row.courseId}>
                  <td>{row.title}</td>
                  <td>
                    <span className={`badge ${row.status}`}>{row.status}</span>
                  </td>
                  <td>{row.enrolments}</td>
                  <td>{row.averageQuizScore}%</td>
                  <td>{row.totalAttempts}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="card">
        <h2>Create New Course</h2>
        <form onSubmit={handleCreateCourse}>
          <div className="form-group">
            <label>Course Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="e.g. Intro to Node.js"
            />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              placeholder="Brief summary of what students will learn"
            />
          </div>
          <div className="form-group">
            <label>Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="Web Development">Web Development</option>
              <option value="Data Science">Data Science</option>
              <option value="Design">Design</option>
              <option value="General">General</option>
            </select>
          </div>
          <div className="form-group">
            <label>Modules (comma-separated)</label>
            <input
              value={modulesText}
              onChange={(e) => setModulesText(e.target.value)}
              placeholder="Basics, Intermediate, Project"
            />
          </div>
          <button type="submit">Create Course</button>
        </form>
      </div>

      <div className="card">
        <h2>My Courses</h2>
        {courses.length === 0 ? (
          <p className="muted">You haven&apos;t created any courses yet.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((c) => (
                <tr key={c._id}>
                  <td>
                    <Link to={`/courses/${c._id}`}>{c.title}</Link>
                  </td>
                  <td>{c.category}</td>
                  <td>
                    <span className={`badge ${c.status}`}>{c.status}</span>
                  </td>
                  <td>
                    <button
                      className="danger"
                      onClick={() => handleDeleteCourse(c._id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {courses.length > 0 && (
        <>
          <div className="card">
            <h2>Add Lesson to Course</h2>
            <form onSubmit={handleAddLesson}>
              <div className="form-group">
                <label>Course</label>
                <select
                  value={lessonCourseId}
                  onChange={(e) => setLessonCourseId(e.target.value)}
                >
                  {courses.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Module Title</label>
                <input
                  value={moduleTitle}
                  onChange={(e) => setModuleTitle(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Lesson Title</label>
                <input
                  value={lessonTitle}
                  onChange={(e) => setLessonTitle(e.target.value)}
                  required
                  placeholder="Lesson 1: Getting Started"
                />
              </div>
              <div className="form-group">
                <label>Lesson Content</label>
                <textarea
                  rows={3}
                  value={lessonContent}
                  onChange={(e) => setLessonContent(e.target.value)}
                  required
                  placeholder="Write lesson notes here..."
                />
              </div>
              <div className="form-group">
                <label>Order</label>
                <input
                  type="number"
                  min={1}
                  value={lessonOrder}
                  onChange={(e) => setLessonOrder(e.target.value)}
                />
              </div>
              <button type="submit">Add Lesson</button>
            </form>
          </div>

          <div className="card">
            <h2>Create / Update Course Quiz</h2>
            <form onSubmit={handleSaveQuiz}>
              <div className="form-group">
                <label>Course</label>
                <select
                  value={quizCourseId}
                  onChange={(e) => setQuizCourseId(e.target.value)}
                >
                  {courses.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Quiz Title</label>
                <input
                  value={quizTitle}
                  onChange={(e) => setQuizTitle(e.target.value)}
                  required
                  placeholder="Final Quiz"
                />
              </div>

              {questions.map((q, idx) => (
                <div key={idx} className="card">
                  <div className="form-group">
                    <label>Question {idx + 1}</label>
                    <input
                      value={q.questionText}
                      onChange={(e) => {
                        const copy = [...questions];
                        copy[idx].questionText = e.target.value;
                        setQuestions(copy);
                      }}
                      required
                      placeholder="Enter question text"
                    />
                  </div>
                  <div className="form-group">
                    <label>Options (comma-separated)</label>
                    <input
                      value={q.optionsText}
                      onChange={(e) => {
                        const copy = [...questions];
                        copy[idx].optionsText = e.target.value;
                        setQuestions(copy);
                      }}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Correct Option Index (0 = first option)</label>
                    <input
                      type="number"
                      min={0}
                      value={q.correctOptionIndex}
                      onChange={(e) => {
                        const copy = [...questions];
                        copy[idx].correctOptionIndex = e.target.value;
                        setQuestions(copy);
                      }}
                      required
                    />
                  </div>
                </div>
              ))}

              <div className="btn-row">
                <button
                  type="button"
                  className="secondary"
                  onClick={() =>
                    setQuestions((prev) => [
                      ...prev,
                      {
                        questionText: '',
                        optionsText: 'Option A, Option B, Option C, Option D',
                        correctOptionIndex: 0,
                      },
                    ])
                  }
                >
                  + Add Question
                </button>
                <button type="submit">Save Quiz</button>
              </div>
            </form>
          </div>
        </>
      )}
    </div>
  );
}
