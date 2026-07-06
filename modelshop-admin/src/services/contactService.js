import api from '../configs/axios';
import { API_ENDPOINTS } from '../configs/constants';

const contactService = {
  getAllContacts: () => api.get(API_ENDPOINTS.CONTACTS),
  getContactById: (id) => api.get(`${API_ENDPOINTS.CONTACTS}/${id}`),
  updateContact: (id, contactData) => api.put(`${API_ENDPOINTS.CONTACTS}/${id}`, contactData),
  deleteContact: (id) => api.delete(`${API_ENDPOINTS.CONTACTS}/${id}`),
};

export default contactService;
