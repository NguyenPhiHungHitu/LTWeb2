package com.modelshop.controller;

import com.modelshop.dto.response.ApiResponse;
import com.modelshop.entity.Contact;
import com.modelshop.service.ContactService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/contacts")
public class ContactController {

    @Autowired
    private ContactService contactService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<Contact>>> getAllContacts() {
        return ResponseEntity.ok(ApiResponse.success(contactService.getAllContacts()));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Contact>> getContactById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(contactService.getContactById(id)));
    }

    @GetMapping("/email/{email}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<Contact>>> getContactsByEmail(@PathVariable String email) {
        return ResponseEntity.ok(ApiResponse.success(contactService.getContactsByEmail(email)));
    }

    @GetMapping("/user/{userId}")
    @PreAuthorize("hasRole('ADMIN') or (isAuthenticated() and principal.id == #userId)")
    public ResponseEntity<ApiResponse<List<Contact>>> getContactsByUserId(@PathVariable Long userId) {
        return ResponseEntity.ok(ApiResponse.success(contactService.getContactsByUserId(userId)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Contact>> createContact(@RequestBody Contact contact) {
        return ResponseEntity.ok(ApiResponse.success("Contact message submitted successfully", contactService.createContact(contact)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Contact>> updateContact(@PathVariable Long id, @RequestBody Contact contact) {
        return ResponseEntity.ok(ApiResponse.success("Contact message updated successfully", contactService.updateContact(id, contact)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteContact(@PathVariable Long id) {
        contactService.deleteContact(id);
        return ResponseEntity.ok(ApiResponse.success("Contact message deleted successfully", null));
    }
}
