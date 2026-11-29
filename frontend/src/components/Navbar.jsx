import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        LearnHub
      </Link>
      <div className="navbar-links">
        <Link to="/">Courses</Link>

        {user?.role === 'student' && (
          <Link to="/my-learning">My Learning</Link>
        )}

        {(user?.role === 'instructor' || user?.role === 'admin') && (
          <Link to="/instructor">Instructor Dashboard</Link>
        )}

        {user?.role === 'admin' && <Link to="/admin">Admin Panel</Link>}

        {user ? (
          <>
            <span className="badge">
              {user.name} ({user.role})
            </span>
            <button className="secondary" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}
