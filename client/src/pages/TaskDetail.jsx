import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getTaskById, updateTask, deleteTask } from '../api/tasks';
import { getCommentsByTask, addComment, deleteComment } from '../api/comments';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';

const PRIORITY_BADGE = { low: 'gray', medium: 'amber', high: 'red' };

const TaskDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [task, setTask] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = async () => {
    setLoading(true);
    const [taskRes, commentsRes] = await Promise.all([
      getTaskById(id),
      getCommentsByTask(id),
    ]);
    setTask(taskRes.data);
    setComments(commentsRes.data);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  if (loading) return <div className="p-8 text-text-secondary text-sm">Loading...</div>;
  if (!task) return <div className="p-8 text-text-secondary text-sm">Task not found</div>;

  const handleStatusChange = async (e) => {
    const res = await updateTask(id, { status: e.target.value });
    setTask(res.data);
  };

  const handleDelete = async () => {
    if (!confirm('Delete this task permanently?')) return;
    await deleteTask(id);
    navigate(`/projects/${task.project}`);
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    try {
      const res = await addComment(id, newComment);
      setComments((prev) => [...prev, res.data]);
      setNewComment('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add comment');
    }
  };

  const handleDeleteComment = async (commentId) => {
    await deleteComment(commentId);
    setComments((prev) => prev.filter((c) => c._id !== commentId));
  };

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <Link
        to={`/projects/${task.project}`}
        className="text-sm text-text-secondary hover:text-brand transition"
      >
        ← Back to Project
      </Link>

      <div className="flex justify-between items-start mt-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{task.title}</h1>
          <p className="text-text-secondary mt-1.5 text-sm">{task.description}</p>
        </div>
        <Button variant="danger" size="sm" onClick={handleDelete}>
          Delete Task
        </Button>
      </div>

      <div className="flex flex-wrap gap-5 mb-6 text-sm bg-background rounded-lg p-4">
        <div className="flex items-center gap-2">
          <span className="text-text-secondary">Status</span>
          <select
            value={task.status}
            onChange={handleStatusChange}
            className="border border-border rounded-md p-1.5 text-sm bg-surface focus:outline-none focus:ring-1 focus:ring-brand"
          >
            <option value="todo">Todo</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-text-secondary">Priority</span>
          <Badge color={PRIORITY_BADGE[task.priority]}>{task.priority}</Badge>
        </div>
        {task.assignedTo && (
          <div className="flex items-center gap-2">
            <span className="text-text-secondary">Assigned to</span>
            <span className="font-medium">{task.assignedTo.name}</span>
          </div>
        )}
      </div>

      <div className="border-t border-border pt-6">
        <h2 className="text-base font-semibold tracking-tight mb-4">
          Comments ({comments.length})
        </h2>

        {error && (
          <p className="bg-red-50 text-red-700 text-sm p-2.5 rounded-lg mb-4">
            {error}
          </p>
        )}

        <div className="space-y-3 mb-4">
          {comments.map((c) => (
            <div key={c._id} className="border border-border rounded-lg p-3.5">
              <div className="flex justify-between items-center mb-1.5">
                <span className="font-medium text-sm">{c.author.name}</span>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-text-secondary">
                    {new Date(c.createdAt).toLocaleString()}
                  </span>
                  {c.author._id === user._id && (
                    <button
                      onClick={() => handleDeleteComment(c._id)}
                      className="text-red-600 text-xs hover:underline"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
              <p className="text-sm text-text-primary">{c.message}</p>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddComment} className="flex gap-2">
          <input
            type="text"
            placeholder="Add a comment..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            className="flex-1 border border-border rounded-lg p-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-brand"
          />
          <Button type="submit">Post</Button>
        </form>
      </div>
    </div>
  );
};

export default TaskDetail;