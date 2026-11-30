import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function CourseDetailPage() {
  const { id } = useParams();
  const { user, authFetch } = useAuth();

  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [hasQuiz, setHasQuiz] = useState(false);

  const [enrollment, setEnrollment] = useState(null);
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [attempts, setAttempts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(
  `https://learnhub-1-qyek.onrender.com/api/courses/${id}`
);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to load course');
      setCourse(data.course);
      setLessons(data.lessons);
      setHasQuiz(data.hasQuiz);

      if (user?.role === 'student') {
        const enrRes = await authFetch('/api/enrollments/my');
        if (enrRes.ok) {
          const enrData = await enrRes.json();
          const match = enrData.enrollments.find(
            (e) => e.course?._id === id
          );
          setEnrollment(match || null);

          if (match && data.hasQuiz) {
            const quizRes = await authFetch(`/api/quizzes/course/${id}`);
            if (quizRes.ok) {
              const qData = await quizRes.json();
              setQuiz(qData.quiz);
              setAnswers(new Array(qData.quiz.questions.length).fill(0));
            }
            const attRes = await authFetch(`/api/quizzes/${id}/attempts/my`);
            if (attRes.ok) {
              const aData = await attRes.json();
              setAttempts(aData.attempts);
            }
          }
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id, user?.id]);

  const handleEnroll = async () => {
    setError('');
    setMessage('');
    try {
      const res = await authFetch('/api/enrollments', {
        method: 'POST',
        body: JSON.stringify({ courseId: id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Enrolment failed');
      setMessage('Successfully enrolled!');
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleToggleLesson = async (lessonId) => {
    setError('');
    try {
      const res = await authFetch(
        `/api/enrollments/${id}/lessons/${lessonId}/toggle`,
        { method: 'PATCH' }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Could not update progress');
      setEnrollment((prev) => ({
        ...prev,
        completedLessons: data.completedLessons,
        progressPercent: data.progressPercent,
      }));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSubmitQuiz = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const res = await authFetch(`/api/quizzes/${id}/submit`, {
        method: 'POST',
        body: JSON.stringify({ answers }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Quiz submission failed');
      setMessage(
        `Quiz graded! You scored ${data.attempt.correctCount}/${data.attempt.totalQuestions} (${data.attempt.scorePercent}%).`
      );
      setAttempts((prev) => [data.attempt, ...prev]);
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <p>Loading course...</p>;
  if (!course) return <div className="error-msg">{error || 'Course not found'}</div>;

  return (
    <div>
      {error && <div className="error-msg">{error}</div>}
      {message && <div className="success-msg">{message}</div>}

      <div className="card">
        <div className="btn-row" style={{ justifyContent: 'space-between' }}>
          <span className="badge">{course.category}</span>
          <span className={`badge ${course.status}`}>{course.status}</span>
        </div>
        <h1 style={{ marginTop: 8 }}>{course.title}</h1>
        <p>{course.description}</p>
        <p className="muted">
          Instructor: {course.instructor?.name} ({course.instructor?.email})
        </p>

        {user?.role === 'student' && !enrollment && (
          <button onClick={handleEnroll}>Enrol in Course</button>
        )}

        {enrollment && (
          <div style={{ marginTop: 12 }}>
            <strong>Progress: {enrollment.progressPercent}%</strong>
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{ width: `${enrollment.progressPercent}%` }}
              />
            </div>
          </div>
        )}
      </div>

      <div className="card">
        <h2>Modules &amp; Lessons</h2>
        {course.modules?.length > 0 && (
          <p className="muted">
            Modules: {course.modules.map((m) => m.title).join(' • ')}
          </p>
        )}
        {lessons.length === 0 ? (
          <p className="muted">No lessons added yet.</p>
        ) : (
          lessons.map((lesson) => {
            const isCompleted = enrollment?.completedLessons?.some(
              (cid) => String(cid) === String(lesson._id)
            );
            return (
              <div key={lesson._id} className="card">
                <div
                  className="btn-row"
                  style={{ justifyContent: 'space-between' }}
                >
                  <div>
                    <span className="badge">{lesson.moduleTitle}</span>
                    <h3 style={{ marginTop: 6, marginBottom: 4 }}>
                      {lesson.title}
                    </h3>
                  </div>
                  {enrollment && (
                    <button
                      className={isCompleted ? 'success' : 'secondary'}
                      onClick={() => handleToggleLesson(lesson._id)}
                    >
                      {isCompleted ? 'Completed ✓' : 'Mark Complete'}
                    </button>
                  )}
                </div>
                <p style={{ marginBottom: 0 }}>{lesson.content}</p>
              </div>
            );
          })
        )}
      </div>

      {enrollment && hasQuiz && quiz && (
        <div className="card">
          <h2>Quiz: {quiz.title}</h2>
          <form onSubmit={handleSubmitQuiz}>
            {quiz.questions.map((q, qIdx) => (
              <div key={q._id} className="card">
                <p>
                  <strong>
                    Q{qIdx + 1}. {q.questionText}
                  </strong>
                </p>
                {q.options.map((opt, optIdx) => (
                  <label
                    key={optIdx}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      marginBottom: 6,
                      fontWeight: 400,
                    }}
                  >
                    <input
                      type="radio"
                      name={`question-${qIdx}`}
                      checked={answers[qIdx] === optIdx}
                      onChange={() => {
                        const updated = [...answers];
                        updated[qIdx] = optIdx;
                        setAnswers(updated);
                      }}
                      style={{ width: 'auto' }}
                    />
                    {opt}
                  </label>
                ))}
              </div>
            ))}
            <button type="submit">Submit Quiz</button>
          </form>

          {attempts.length > 0 && (
            <div style={{ marginTop: 18 }}>
              <h3>Your Past Attempts</h3>
              <table className="table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Score</th>
                    <th>Percentage</th>
                  </tr>
                </thead>
                <tbody>
                  {attempts.map((a) => (
                    <tr key={a._id}>
                      <td>{new Date(a.createdAt).toLocaleString()}</td>
                      <td>
                        {a.correctCount} / {a.totalQuestions}
                      </td>
                      <td>{a.scorePercent}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
