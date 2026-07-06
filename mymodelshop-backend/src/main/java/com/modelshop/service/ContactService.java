package com.modelshop.service;

import com.modelshop.entity.Contact;
import java.util.List;

public interface ContactService {
    List<Contact> getAllContacts();
    Contact getContactById(Long id);
    List<Contact> getContactsByEmail(String email);
    List<Contact> getContactsByUserId(Long userId);
    Contact createContact(Contact contact);
    Contact updateContact(Long id, Contact contact);
    void deleteContact(Long id);
}
