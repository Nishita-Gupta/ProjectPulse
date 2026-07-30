import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMyProjects } from '../api/projects';
import CreateProjectModal from '../components/CreateProjectModal';
import Navbar from '../components/Navbar';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const fetchProjects = async () => {
    setLoading(true);
    const res = await getMyProjects();
    setProjects(res.data);
    setLoading(false);
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleCreated = (newProject) => {
    setProjects((prev) => [newProject, ...prev]);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="p-8 max-w-4xl mx-auto">
        <div className="flex justify-between items-end mb-8">
          <div>
            <div className="eyebrow">Workspace</div>
            <h1 className="font-display text-3xl font-semibold tracking-tight">
              My Projects
            </h1>
          </div>
          <Button onClick={() => setShowModal(true)}>+ Create Project</Button>
        </div>

        {loading ? (
          <p className="text-text-secondary text-sm">Loading projects...</p>
        ) : projects.length === 0 ? (
          <div className="bg-surface border border-border rounded-2xl p-10 text-center">
            <p className="text-text-secondary text-sm">
              You don't have any projects yet. Create one to get started.
            </p>
          </div>
        ) : (
          <div className="grid gap-3">
            {projects.map((project) => (
              <Link
                key={project._id}
                to={`/projects/${project._id}`}
                className="block bg-surface border border-border rounded-xl p-4 hover:shadow-sm transition"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="font-medium text-base">{project.title}</h2>
                    <p className="text-text-secondary text-sm mt-0.5">
                      {project.description}
                    </p>
                  </div>
                  <Badge color="brand">{project.visibility}</Badge>
                </div>
                <p className="font-mono text-xs text-text-secondary mt-3">
                  {project.members.length} member
                  {project.members.length !== 1 ? 's' : ''}
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <CreateProjectModal
          onClose={() => setShowModal(false)}
          onCreated={handleCreated}
        />
      )}
    </div>
  );
};

export default Projects;