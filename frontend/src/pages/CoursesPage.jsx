import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

export default function CoursesPage() {
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchCourses = async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.append('search', search.trim());
      if (category !== 'All') params.append('category', category);

      const res = await fetch(`https://learnhub-1-qyek.onrender.com/api/courses?${params.toString()}`);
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
    fetchCourses();
  }, [category]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchCourses();
  };

  return (
    <div>
      <h1>Explore Courses</h1>

      <form onSubmit={handleSearch} className="card btn-row">
        <input
          type="text"
          placeholder="Search courses by title..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ flex: 1, minWidth: 200 }}
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          style={{ width: 180 }}
        >
          <option value="All">All Categories</option>
          <option value="Web Development">Web Development</option>
          <option value="Data Science">Data Science</option>
          <option value="Design">Design</option>
          <option value="General">General</option>
        </select>
        <button type="submit">Search</button>
      </form>

      {error && <div className="error-msg">{error}</div>}
      {loading ? (
        <p>Loading courses...</p>
      ) : courses.length === 0 ? (
        <div className="card">No approved courses found.</div>
      ) : (
        <div className="grid">
          {courses.map((course) => (
            <div key={course._id} className="card">
              <span className="badge">{course.category}</span>
              <h3 style={{ marginTop: 8 }}>{course.title}</h3>
              <p className="muted">{course.description}</p>
              <p className="muted">
                Instructor: {course.instructor?.name || 'Unknown'}
              </p>
              <Link to={`/courses/${course._id}`}>
                <button>View Course</button>
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
