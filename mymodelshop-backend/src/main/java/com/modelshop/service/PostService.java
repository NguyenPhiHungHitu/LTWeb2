package com.modelshop.service;

import com.modelshop.dto.request.PostRequest;
import com.modelshop.dto.response.PostResponse;
import java.util.List;

public interface PostService {
    List<PostResponse> getAllPosts();
    PostResponse getPostById(Long id);
    PostResponse getPostBySlug(String slug);
    List<PostResponse> getPostsByTopicId(String topicId);
    List<PostResponse> getPostsByType(String type);
    PostResponse createPost(PostRequest postRequest);
    PostResponse updatePost(Long id, PostRequest postRequest);
    void deletePost(Long id);
}
