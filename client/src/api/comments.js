import api from './axios';

export const getCommentsByTask = (taskId) => api.get(`/tasks/${taskId}/comments`);

export const addComment = (taskId, message) =>
  api.post(`/tasks/${taskId}/comments`, { message });

export const deleteComment = (commentId) => api.delete(`/comments/${commentId}`);