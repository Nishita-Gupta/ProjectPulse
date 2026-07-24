import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Button from '../components/ui/Button';

const Dashboard = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="p-8 max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold tracking-tight mb-1">
          Welcome, {user?.name}
        </h1>
        <p className="text-text-secondary text-sm mb-6">{user?.email}</p>

        <div className="bg-surface border border-border rounded-xl p-6">
          <p className="text-text-secondary text-sm mb-4">
            Your projects and productivity analytics will appear here soon.
          </p>
          <Link to="/projects">
            <Button>View My Projects</Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;