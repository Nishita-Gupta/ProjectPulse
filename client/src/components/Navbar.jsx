import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-surface border-b border-border px-6 py-3.5 flex justify-between items-center">
      <Link to="/dashboard" className="font-display text-lg font-semibold tracking-tight">
        Project<span className="text-brand">Pulse</span>
      </Link>

      <div className="flex items-center gap-6 text-sm">
        <Link to="/dashboard" className="text-text-secondary hover:text-text-primary transition">
          Dashboard
        </Link>
        <Link to="/projects" className="text-text-secondary hover:text-text-primary transition">
          Projects
        </Link>
        <span className="font-mono text-xs text-text-secondary">{user?.name}</span>
        <button onClick={handleLogout} className="text-red-600 hover:underline">
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;