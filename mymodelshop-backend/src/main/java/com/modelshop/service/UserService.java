package com.modelshop.service;

import com.modelshop.dto.request.RegisterRequest;
import com.modelshop.entity.User;

import java.util.List;

public interface UserService {
    User registerUser(RegisterRequest registerRequest);
    User getUserByUsername(String username);
    User getUserById(Long id);
    User updateUserProfile(Long id, User userDetails);
    List<User> getAllUsers();
    User toggleUserActive(Long id);
}
