import api from '../configs/axios';

const contactService = {
  createContact: (contactData) => api.post('/contacts', contactData),
  getContactsByUserId: (userId) => api.get(`/contacts/user/${userId}`)
};

export default contactService;
