import api from '../configs/axios';

const postService = {
  getAllPosts: () => api.get('/posts'),
  getPostById: (id) => api.get(`/posts/${id}`),
  getPostBySlug: (slug) => api.get(`/posts/slug/${slug}`),
  getPostsByTopic: (topicId) => api.get(`/posts/topic/${topicId}`),
  getAllTopics: () => api.get('/topics'),
  getTopicBySlug: (slug) => api.get(`/topics/slug/${slug}`)
};

export default postService;
