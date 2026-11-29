import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function AdminDashboardPage() {
  const { authFetch } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadCourses = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await authFetch('/api/admin/courses');
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to load courses');
      setCourses(data.courses);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const handleStatusChange = async (courseId, status) => {
    setError('');
    setMessage('');
    try {
      const res = await authFetch(`/api/admin/courses/${courseId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update status');
      setMessage(`Course "${data.course.title}" marked as ${status}.`);
      setCourses((prev) =>
        prev.map((c) => (c._id === courseId ? data.course : c))
      );
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h1>Admin Panel - Course Moderation</h1>
      {error && <div className="error-msg">{error}</div>}
      {message && <div className="success-msg">{message}</div>}

      <div className="card">
        {loading ? (
          <p>Loading all courses...</p>
        ) : courses.length === 0 ? (
          <p className="muted">No courses available.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Instructor</th>
                <th>Category</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((course) => (
                <tr key={course._id}>
                  <td>{course.title}</td>
                  <td>{course.instructor?.name || 'Unknown'}</td>
                  <td>{course.category}</td>
                  <td>
                    <span className={`badge ${course.status}`}>
                      {course.status}
                    </span>
                  </td>
                  <td>
                    <div className="btn-row">
                      <button
                        className="success"
                        onClick={() =>
                          handleStatusChange(course._id, 'approved')
                        }
                        disabled={course.status === 'approved'}
                      >
                        Approve
                      </button>
                      <button
                        className="danger"
                        onClick={() =>
                          handleStatusChange(course._id, 'blocked')
                        }
                        disabled={course.status === 'blocked'}
                      >
                        Block
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
