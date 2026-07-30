import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  getProjectById,
  addMember,
  removeMember,
  deleteProject,
  leaveProject,
} from '../api/projects';
import TaskBoard from '../components/TaskBoard';
import Navbar from '../components/Navbar';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import EditProjectModal from '../components/Editprojectmodal';

const ProjectDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [inviteEmail, setInviteEmail] = useState('');
  const [error, setError] = useState('');
  const [showEditModal, setShowEditModal] = useState(false);

  const fetchProject = async () => {
    setLoading(true);
    const res = await getProjectById(id);
    setProject(res.data);
    setLoading(false);
  };

  useEffect(() => {
    fetchProject();
  }, [id]);

  if (loading)
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="p-8 text-text-secondary text-sm">Loading...</div>
      </div>
    );
  if (!project)
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="p-8 text-text-secondary text-sm">Project not found</div>
      </div>
    );

  const isOwner = project.owner._id === user._id;

  const handleInvite = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await addMember(id, inviteEmail);
      setProject(res.data);
      setInviteEmail('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to invite member');
    }
  };

  const handleRemoveMember = async (memberId) => {
    try {
      await removeMember(id, memberId);
      fetchProject();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to remove member');
    }
  };

  const handleDeleteProject = async () => {
    if (!confirm('Delete this project permanently?')) return;
    await deleteProject(id);
    navigate('/projects');
  };

  const handleLeave = async () => {
    if (!confirm('Leave this project?')) return;
    await leaveProject(id);
    navigate('/projects');
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="p-8 max-w-3xl mx-auto">
        <div className="flex justify-between items-start mb-6">
          <div>
            <div className="eyebrow">Project</div>
            <h1 className="font-display text-3xl font-semibold tracking-tight">
              {project.title}
            </h1>
            <p className="text-text-secondary text-sm mt-1.5">
              {project.description}
            </p>
            <Badge color="brand" className="mt-3">
              {project.visibility}
            </Badge>
          </div>

          <div className="flex items-center gap-2">
            <Link to={`/projects/${id}/analytics`}>
              <Button variant="secondary" size="sm">View Analytics</Button>
            </Link>
            {isOwner && (
              <Button variant="secondary" size="sm" onClick={() => setShowEditModal(true)}>
                Edit Project
              </Button>
            )}
            {isOwner ? (
              <Button variant="danger" size="sm" onClick={handleDeleteProject}>
                Delete Project
              </Button>
            ) : (
              <Button variant="secondary" size="sm" onClick={handleLeave}>
                Leave Project
              </Button>
            )}
          </div>
        </div>

        {error && (
          <p className="bg-red-50 text-red-700 text-sm p-2.5 rounded-lg mb-4">
            {error}
          </p>
        )}

        <div className="border-t border-border pt-6">
          <div className="eyebrow">Team</div>
          <h2 className="font-display text-xl font-semibold tracking-tight mb-3">
            Members
          </h2>
          <ul className="space-y-2 mb-5">
            {project.members.map((m) => (
              <li
                key={m._id}
                className="flex justify-between items-center bg-surface border border-border rounded-lg p-3.5"
              >
                <div>
                  <p className="font-medium text-sm">{m.user.name}</p>
                  <p className="text-xs text-text-secondary">{m.user.email}</p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge color={m.role === 'owner' ? 'brand' : 'gray'}>
                    {m.role}
                  </Badge>
                  {isOwner && m.role !== 'owner' && (
                    <button
                      onClick={() => handleRemoveMember(m.user._id)}
                      className="text-red-600 text-xs hover:underline"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>

          {isOwner && (
            <form onSubmit={handleInvite} className="flex gap-2">
              <input
                type="email"
                placeholder="Invite by email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                className="flex-1 border border-border rounded-lg p-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-brand"
                required
              />
              <Button type="submit">Invite</Button>
            </form>
          )}
        </div>

        <div className="border-t border-border pt-6 mt-6">
          <TaskBoard projectId={id} members={project.members} />
        </div>
      </div>

      {showEditModal && (
        <EditProjectModal
          project={project}
          onClose={() => setShowEditModal(false)}
          onUpdated={(updated) => setProject(updated)}
        />
      )}
    </div>
  );
};

export default ProjectDetail;