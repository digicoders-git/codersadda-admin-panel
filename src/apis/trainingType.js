import http from './http';

export const getTrainingTypes = async (params) => {
  const response = await http.get('/training-types/get', { params });
  return response.data;
};

export const createTrainingType = async (data) => {
  const response = await http.post('/training-types/create', data);
  return response.data;
};

export const updateTrainingType = async (id, data) => {
  const response = await http.put(`/training-types/update/${id}`, data);
  return response.data;
};

export const toggleTrainingTypeStatus = async (id) => {
  const response = await http.patch(`/training-types/toggle-status/${id}`);
  return response.data;
};

export const deleteTrainingType = async (id) => {
  const response = await http.delete(`/training-types/delete/${id}`);
  return response.data;
};
