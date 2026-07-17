import api from './axios';

export const getMyProjects = () => api.get('/projects');

export const getProjectById = (id) => api.get(`/projects/${id}`);

export const createProject = (data) => api.post('/projects', data);

export const updateProject = (id, data) => api.put(`/projects/${id}`, data);

export const deleteProject = (id) => api.delete(`/projects/${id}`);

export const addMember = (id, email) =>
  api.post(`/projects/${id}/members`, { email });

export const removeMember = (id, memberId) =>
  api.delete(`/projects/${id}/members/${memberId}`);

export const leaveProject = (id) => api.post(`/projects/${id}/leave`);