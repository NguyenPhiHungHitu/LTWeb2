package com.modelshop.service.impl;

import com.modelshop.dto.request.PostRequest;
import com.modelshop.dto.response.PostResponse;
import com.modelshop.entity.Post;
import com.modelshop.exception.ResourceNotFoundException;
import com.modelshop.repository.PostRepository;
import com.modelshop.service.PostService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class PostServiceImpl implements PostService {

    @Autowired
    private PostRepository postRepository;

    private PostResponse mapToResponse(Post post) {
        return PostResponse.builder()
                .id(post.getId())
                .topicId(post.getTopicId())
                .slug(post.getSlug())
                .title(post.getTitle())
                .detail(post.getDetail())
                .image(post.getImage())
                .type(post.getType())
                .description(post.getDescription())
                .createdAt(post.getCreatedAt())
                .updatedAt(post.getUpdatedAt())
                .createdBy(post.getCreatedBy())
                .updatedBy(post.getUpdatedBy())
                .status(post.getStatus())
                .build();
    }

    @Override
    public List<PostResponse> getAllPosts() {
        return postRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public PostResponse getPostById(Long id) {
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Post not found with id: " + id));
        return mapToResponse(post);
    }

    @Override
    public PostResponse getPostBySlug(String slug) {
        Post post = postRepository.findBySlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Post not found with slug: " + slug));
        return mapToResponse(post);
    }

    @Override
    public List<PostResponse> getPostsByTopicId(String topicId) {
        return postRepository.findByTopicId(topicId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<PostResponse> getPostsByType(String type) {
        return postRepository.findByType(type).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public PostResponse createPost(PostRequest postRequest) {
        Post post = Post.builder()
                .topicId(postRequest.getTopicId())
                .slug(postRequest.getSlug())
                .title(postRequest.getTitle())
                .detail(postRequest.getDetail())
                .image(postRequest.getImage())
                .type(postRequest.getType())
                .description(postRequest.getDescription())
                .createdBy(postRequest.getCreatedBy())
                .updatedBy(postRequest.getUpdatedBy())
                .status(postRequest.getStatus())
                .build();
        return mapToResponse(postRepository.save(post));
    }

    @Override
    @Transactional
    public PostResponse updatePost(Long id, PostRequest postRequest) {
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Post not found with id: " + id));
        post.setTopicId(postRequest.getTopicId());
        post.setSlug(postRequest.getSlug());
        post.setTitle(postRequest.getTitle());
        post.setDetail(postRequest.getDetail());
        post.setImage(postRequest.getImage());
        post.setType(postRequest.getType());
        post.setDescription(postRequest.getDescription());
        if (postRequest.getCreatedBy() != null) {
            post.setCreatedBy(postRequest.getCreatedBy());
        }
        post.setUpdatedBy(postRequest.getUpdatedBy());
        post.setStatus(postRequest.getStatus());
        return mapToResponse(postRepository.save(post));
    }

    @Override
    @Transactional
    public void deletePost(Long id) {
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Post not found with id: " + id));
        postRepository.delete(post);
    }
}
