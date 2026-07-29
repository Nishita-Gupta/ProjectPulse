import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getMyProjects } from '../api/projects';
import Navbar from '../components/Navbar';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import StatCard from '../components/ui/StatCard';

const Dashboard = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      setLoading(true);
      const res = await getMyProjects();
      setProjects(res.data);
      setLoading(false);
    };
    fetchProjects();
  }, []);

  const ownedCount = projects.filter((p) => p.owner._id === user._id).length;
  const memberCount = projects.length - ownedCount;
  const recentProjects = [...projects]
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    .slice(0, 4);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="p-8 max-w-4xl mx-auto">
        <div className="eyebrow">Overview</div>
        <h1 className="font-display text-3xl font-semibold tracking-tight mb-1">
          Welcome back, {user?.name?.split(' ')[0]}
        </h1>
        <p className="text-text-secondary text-sm mb-8">{user?.email}</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <StatCard label="Total Projects" value={projects.length} />
          <StatCard label="Owned By You" value={ownedCount} />
          <StatCard label="Member Of" value={memberCount} />
        </div>

        <div className="flex justify-between items-center mb-4">
          <h2 className="font-display text-xl font-semibold tracking-tight">
            Recent Projects
          </h2>
          <Link to="/projects" className="text-sm text-brand hover:underline">
            View all →
          </Link>
        </div>

        {loading ? (
          <p className="text-text-secondary text-sm">Loading...</p>
        ) : recentProjects.length === 0 ? (
          <div className="bg-surface border border-border rounded-2xl p-8 text-center">
            <p className="text-text-secondary text-sm mb-4">
              You don't have any projects yet.
            </p>
            <Link to="/projects">
              <Button>Create your first project</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {recentProjects.map((project) => (
              <Link
                key={project._id}
                to={`/projects/${project._id}`}
                className="block bg-surface border border-border rounded-xl p-4 hover:shadow-sm transition"
              >
                <div className="flex justify-between items-start mb-1.5">
                  <h3 className="font-medium text-sm">{project.title}</h3>
                  <Badge color="brand">{project.visibility}</Badge>
                </div>
                <p className="text-xs text-text-secondary line-clamp-1">
                  {project.description || 'No description'}
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;