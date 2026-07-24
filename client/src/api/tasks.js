import api from './axios';

export const getTasksByProject = (projectId) =>
  api.get(`/projects/${projectId}/tasks`);

export const createTask = (projectId, data) =>
  api.post(`/projects/${projectId}/tasks`, data);

export const getTaskById = (taskId) => api.get(`/tasks/${taskId}`);

export const updateTask = (taskId, data) => api.put(`/tasks/${taskId}`, data);

export const deleteTask = (taskId) => api.delete(`/tasks/${taskId}`);