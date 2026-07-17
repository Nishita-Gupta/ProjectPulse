import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMyProjects } from '../api/projects';
import CreateProjectModal from '../components/CreateProjectModal';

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

  if (loading) return <div className="p-8">Loading projects...</div>;

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">My Projects</h1>
        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          + Create Project
        </button>
      </div>

      {projects.length === 0 ? (
        <p className="text-gray-500">
          You don't have any projects yet. Create one to get started.
        </p>
      ) : (
        <div className="grid gap-4">
          {projects.map((project) => (
            <Link
              key={project._id}
              to={`/projects/${project._id}`}
              className="block border rounded-lg p-4 hover:shadow-md transition"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-lg font-semibold">{project.title}</h2>
                  <p className="text-gray-600 text-sm">{project.description}</p>
                </div>
                <span className="text-xs bg-gray-100 px-2 py-1 rounded capitalize">
                  {project.visibility}
                </span>
              </div>
              <p className="text-xs text-gray-400 mt-2">
                {project.members.length} member
                {project.members.length !== 1 ? 's' : ''}
              </p>
            </Link>
          ))}
        </div>
      )}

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