import http from './http';

export const getTrainingPrograms = async (params) => {
  const response = await http.get('/training-programs/get', { params });
  return response.data;
};

export const getTrainingProgramById = async (id) => {
  const response = await http.get(`/training-programs/get/${id}`);
  return response.data;
};

export const createTrainingProgram = async (formData) => {
  const response = await http.post('/training-programs/create', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

export const updateTrainingProgram = async (id, formData) => {
  const response = await http.put(`/training-programs/update/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

export const toggleTrainingProgramStatus = async (id) => {
  const response = await http.patch(`/training-programs/toggle-status/${id}`);
  return response.data;
};

export const deleteTrainingProgram = async (id) => {
  const response = await http.delete(`/training-programs/delete/${id}`);
  return response.data;
};
