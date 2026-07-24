import { useState } from 'react';
import { createProject } from '../api/projects';
import Button from './ui/Button';

const CreateProjectModal = ({ onClose, onCreated }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [visibility, setVisibility] = useState('private');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const inputClass =
    'w-full border border-border rounded-lg p-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-brand';
  const labelClass = 'block text-sm font-medium text-text-primary mb-1.5';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await createProject({ title, description, visibility });
      onCreated(res.data);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create project');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-surface rounded-xl shadow-lg w-full max-w-md p-6">
        <h2 className="text-lg font-semibold tracking-tight mb-5">
          Create New Project
        </h2>

        {error && (
          <p className="bg-red-50 text-red-700 text-sm p-2.5 rounded-lg mb-4">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit}>
          <label className={labelClass}>Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={`${inputClass} mb-4`}
            required
          />

          <label className={labelClass}>Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={`${inputClass} mb-4`}
            rows={3}
          />

          <label className={labelClass}>Visibility</label>
          <select
            value={visibility}
            onChange={(e) => setVisibility(e.target.value)}
            className={`${inputClass} mb-6`}
          >
            <option value="private">Private</option>
            <option value="public">Public</option>
          </select>

          <div className="flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Creating...' : 'Create'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateProjectModal;