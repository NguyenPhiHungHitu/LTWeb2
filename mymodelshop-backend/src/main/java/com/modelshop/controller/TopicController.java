package com.modelshop.controller;

import com.modelshop.dto.response.ApiResponse;
import com.modelshop.entity.Topic;
import com.modelshop.service.TopicService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/topics")
public class TopicController {

    @Autowired
    private TopicService topicService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<Topic>>> getAllTopics() {
        return ResponseEntity.ok(ApiResponse.success(topicService.getAllTopics()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Topic>> getTopicById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(topicService.getTopicById(id)));
    }

    @GetMapping("/slug/{slug}")
    public ResponseEntity<ApiResponse<Topic>> getTopicBySlug(@PathVariable String slug) {
        return ResponseEntity.ok(ApiResponse.success(topicService.getTopicBySlug(slug)));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Topic>> createTopic(@RequestBody Topic topic) {
        return ResponseEntity.ok(ApiResponse.success("Topic created successfully", topicService.createTopic(topic)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Topic>> updateTopic(@PathVariable Long id, @RequestBody Topic topic) {
        return ResponseEntity.ok(ApiResponse.success("Topic updated successfully", topicService.updateTopic(id, topic)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteTopic(@PathVariable Long id) {
        topicService.deleteTopic(id);
        return ResponseEntity.ok(ApiResponse.success("Topic deleted successfully", null));
    }
}
