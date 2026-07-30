import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getTasksByProject, updateTask } from '../api/tasks';
import CreateTaskModal from './CreateTaskModal';
import Button from './ui/Button';
import Badge from './ui/Badge';

const COLUMNS = [
  { key: 'todo', label: 'Todo' },
  { key: 'in-progress', label: 'In Progress' },
  { key: 'completed', label: 'Completed' },
];

const PRIORITY_BADGE = {
  low: 'gray',
  medium: 'amber',
  high: 'red',
};

const TaskBoard = ({ projectId, members }) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const fetchTasks = async () => {
    setLoading(true);
    const res = await getTasksByProject(projectId);
    setTasks(res.data);
    setLoading(false);
  };

  useEffect(() => {
    fetchTasks();
  }, [projectId]);

  const handleCreated = (newTask) => {
    setTasks((prev) => [newTask, ...prev]);
  };

  const handleStatusChange = async (taskId, newStatus) => {
    const res = await updateTask(taskId, { status: newStatus });
    setTasks((prev) => prev.map((t) => (t._id === taskId ? res.data : t)));
  };

  if (loading) return <p className="text-text-secondary text-sm">Loading tasks...</p>;

  return (
    <div>
      <div className="flex justify-between items-center mb-5">
        <div>
          <div className="eyebrow">Board</div>
            <h2 className="font-display text-xl font-semibold tracking-tight">Tasks</h2>
          </div>
        <Button onClick={() => setShowModal(true)} size="sm">
          + Add Task
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {COLUMNS.map((col) => {
          const columnTasks = tasks.filter((t) => t.status === col.key);
          return (
            <div key={col.key} className="bg-background rounded-xl p-3">
              <div className="flex items-center gap-2 mb-4 px-1">
                {col.key === 'in-progress' && (
                  <span className="pulse-indicator" />
                )}
                <h3 className="text-xs font-semibold text-text-secondary uppercase tracking-wide">
                  {col.label}
                </h3>
                <span className="text-xs text-text-secondary">
                  {columnTasks.length}
                </span>
              </div>

              <div className="space-y-2.5">
                {columnTasks.map((task) => (
                  <div
                    key={task._id}
                    className="bg-surface border border-border rounded-lg p-3.5 hover:shadow-sm transition"
                  >
                    <Link
                      to={`/tasks/${task._id}`}
                      className="font-medium text-sm hover:text-brand transition block mb-2.5"
                    >
                      {task.title}
                    </Link>

                    <div className="flex items-center justify-between mb-2.5">
                      <Badge color={PRIORITY_BADGE[task.priority]}>
                        {task.priority}
                      </Badge>
                      {task.assignedTo && (
                        <span className="text-xs text-text-secondary">
                          {task.assignedTo.name}
                        </span>
                      )}
                    </div>

                    <select
                      value={task.status}
                      onChange={(e) => handleStatusChange(task._id, e.target.value)}
                      className="w-full text-xs border border-border rounded-md p-1.5 text-text-secondary bg-surface focus:outline-none focus:ring-1 focus:ring-brand"
                    >
                      {COLUMNS.map((c) => (
                        <option key={c.key} value={c.key}>
                          Move to {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}

                {columnTasks.length === 0 && (
                  <p className="text-xs text-text-secondary px-1 py-2">
                    No tasks here yet
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {showModal && (
        <CreateTaskModal
          projectId={projectId}
          members={members}
          onClose={() => setShowModal(false)}
          onCreated={handleCreated}
        />
      )}
    </div>
  );
};

export default TaskBoard;