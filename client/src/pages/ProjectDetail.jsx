import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  getProjectById,
  addMember,
  removeMember,
  deleteProject,
  leaveProject,
} from '../api/projects';

const ProjectDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [inviteEmail, setInviteEmail] = useState('');
  const [error, setError] = useState('');

  const fetchProject = async () => {
    setLoading(true);
    const res = await getProjectById(id);
    setProject(res.data);
    setLoading(false);
  };

  useEffect(() => {
    fetchProject();
  }, [id]);

  if (loading) return <div className="p-8">Loading...</div>;
  if (!project) return <div className="p-8">Project not found</div>;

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
    <div className="p-8 max-w-3xl mx-auto">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-2xl font-bold">{project.title}</h1>
          <p className="text-gray-600">{project.description}</p>
          <span className="inline-block mt-2 text-xs bg-gray-100 px-2 py-1 rounded capitalize">
            {project.visibility}
          </span>
        </div>

        {isOwner ? (
          <button
            onClick={handleDeleteProject}
            className="text-red-600 border border-red-600 px-3 py-1.5 rounded hover:bg-red-50 text-sm"
          >
            Delete Project
          </button>
        ) : (
          <button
            onClick={handleLeave}
            className="text-gray-600 border px-3 py-1.5 rounded hover:bg-gray-50 text-sm"
          >
            Leave Project
          </button>
        )}
      </div>

      {error && (
        <p className="bg-red-100 text-red-700 text-sm p-2 rounded mb-4">
          {error}
        </p>
      )}

      <div className="border-t pt-6">
        <h2 className="text-lg font-semibold mb-3">Members</h2>
        <ul className="space-y-2 mb-6">
          {project.members.map((m) => (
            <li
              key={m._id}
              className="flex justify-between items-center border rounded p-3"
            >
              <div>
                <p className="font-medium">{m.user.name}</p>
                <p className="text-sm text-gray-500">{m.user.email}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs bg-gray-100 px-2 py-1 rounded capitalize">
                  {m.role}
                </span>
                {isOwner && m.role !== 'owner' && (
                  <button
                    onClick={() => handleRemoveMember(m.user._id)}
                    className="text-red-600 text-sm hover:underline"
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
              className="flex-1 border rounded p-2"
              required
            />
            <button
              type="submit"
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              Invite
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ProjectDetail;