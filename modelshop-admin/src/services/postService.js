import api from '../configs/axios';
import { API_ENDPOINTS } from '../configs/constants';

const postService = {
  getAllPosts: () => api.get(API_ENDPOINTS.POSTS),
  getPostById: (id) => api.get(`${API_ENDPOINTS.POSTS}/${id}`),
  createPost: (postData) => api.post(API_ENDPOINTS.POSTS, postData),
  updatePost: (id, postData) => api.put(`${API_ENDPOINTS.POSTS}/${id}`, postData),
  deletePost: (id) => api.delete(`${API_ENDPOINTS.POSTS}/${id}`),
  uploadImage: (formData) => api.post('/api/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  }),
};

export default postService;
