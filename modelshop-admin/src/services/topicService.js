import api from '../configs/axios';
import { API_ENDPOINTS } from '../configs/constants';

const topicService = {
  getAllTopics: () => api.get(API_ENDPOINTS.TOPICS),
  getTopicById: (id) => api.get(`${API_ENDPOINTS.TOPICS}/${id}`),
  createTopic: (topicData) => api.post(API_ENDPOINTS.TOPICS, topicData),
  updateTopic: (id, topicData) => api.put(`${API_ENDPOINTS.TOPICS}/${id}`, topicData),
  deleteTopic: (id) => api.delete(`${API_ENDPOINTS.TOPICS}/${id}`),
};

export default topicService;
