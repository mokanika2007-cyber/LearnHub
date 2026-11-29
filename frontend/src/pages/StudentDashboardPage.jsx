import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function StudentDashboardPage() {
  const { authFetch } = useAuth();
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const res = await authFetch('/api/enrollments/my');
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Failed to load enrolments');
        setEnrollments(data.enrollments);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div>
      <h1>My Learning</h1>
      {error && <div className="error-msg">{error}</div>}
      {loading ? (
        <p>Loading your courses...</p>
      ) : enrollments.length === 0 ? (
        <div className="card">
          You have not enrolled in any courses yet.{' '}
          <Link to="/">Browse courses</Link>
        </div>
      ) : (
        <div className="grid">
          {enrollments.map((item) => (
            <div key={item._id} className="card">
              <span className="badge">{item.course.category}</span>
              <h3 style={{ marginTop: 8 }}>{item.course.title}</h3>
              <p className="muted">
                {item.completedLessons.length} / {item.totalLessons} lessons
                completed ({item.progressPercent}%)
              </p>
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${item.progressPercent}%` }}
                />
              </div>
              <Link to={`/courses/${item.course._id}`}>
                <button>Continue Learning</button>
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
