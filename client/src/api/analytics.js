import api from './axios';

export const getProjectAnalytics = (projectId) =>
  api.get(`/projects/${projectId}/analytics`);