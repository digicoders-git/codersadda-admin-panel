import http from './http';

export const createBlogCategory = async (data) => {
  const response = await http.post('/blog-category/create', data);
  return response.data;
};

export const getBlogCategories = async (params) => {
  const response = await http.get('/blog-category/get', { params });
  return response.data;
};

export const getBlogCategoryById = async (id) => {
  const response = await http.get(`/blog-category/get/${id}`);
  return response.data;
};

export const updateBlogCategory = async (id, data) => {
  const response = await http.put(`/blog-category/update/${id}`, data);
  return response.data;
};

export const deleteBlogCategory = async (id) => {
  const response = await http.delete(`/blog-category/delete/${id}`);
  return response.data;
};
