package com.modelshop.controller;

import com.modelshop.dto.request.PostRequest;
import com.modelshop.dto.response.PostResponse;
import com.modelshop.dto.response.ApiResponse;
import com.modelshop.service.PostService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/posts")
public class PostController {

    @Autowired
    private PostService postService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<PostResponse>>> getAllPosts() {
        return ResponseEntity.ok(ApiResponse.success(postService.getAllPosts()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<PostResponse>> getPostById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(postService.getPostById(id)));
    }

    @GetMapping("/slug/{slug}")
    public ResponseEntity<ApiResponse<PostResponse>> getPostBySlug(@PathVariable String slug) {
        return ResponseEntity.ok(ApiResponse.success(postService.getPostBySlug(slug)));
    }

    @GetMapping("/topic/{topicId}")
    public ResponseEntity<ApiResponse<List<PostResponse>>> getPostsByTopicId(@PathVariable String topicId) {
        return ResponseEntity.ok(ApiResponse.success(postService.getPostsByTopicId(topicId)));
    }

    @GetMapping("/type/{type}")
    public ResponseEntity<ApiResponse<List<PostResponse>>> getPostsByType(@PathVariable String type) {
        return ResponseEntity.ok(ApiResponse.success(postService.getPostsByType(type)));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<PostResponse>> createPost(@Valid @RequestBody PostRequest postRequest) {
        return ResponseEntity.ok(ApiResponse.success("Post created successfully", postService.createPost(postRequest)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<PostResponse>> updatePost(@PathVariable Long id, @Valid @RequestBody PostRequest postRequest) {
        return ResponseEntity.ok(ApiResponse.success("Post updated successfully", postService.updatePost(id, postRequest)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deletePost(@PathVariable Long id) {
        postService.deletePost(id);
        return ResponseEntity.ok(ApiResponse.success("Post deleted successfully", null));
    }
}
