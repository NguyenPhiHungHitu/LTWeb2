package com.modelshop.service.impl;

import com.modelshop.entity.Topic;
import com.modelshop.exception.ResourceNotFoundException;
import com.modelshop.repository.TopicRepository;
import com.modelshop.service.TopicService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TopicServiceImpl implements TopicService {

    @Autowired
    private TopicRepository topicRepository;

    @Override
    public List<Topic> getAllTopics() {
        return topicRepository.findAll();
    }

    @Override
    public Topic getTopicById(Long id) {
        return topicRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Topic not found with id: " + id));
    }

    @Override
    public Topic getTopicBySlug(String slug) {
        return topicRepository.findBySlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Topic not found with slug: " + slug));
    }

    @Override
    @Transactional
    public Topic createTopic(Topic topic) {
        return topicRepository.save(topic);
    }

    @Override
    @Transactional
    public Topic updateTopic(Long id, Topic topicDetails) {
        Topic topic = getTopicById(id);
        topic.setName(topicDetails.getName());
        topic.setSlug(topicDetails.getSlug());
        topic.setSortOrder(topicDetails.getSortOrder());
        topic.setDescription(topicDetails.getDescription());
        topic.setCreatedBy(topicDetails.getCreatedBy());
        topic.setUpdatedBy(topicDetails.getUpdatedBy());
        topic.setStatus(topicDetails.getStatus());
        return topicRepository.save(topic);
    }

    @Override
    @Transactional
    public void deleteTopic(Long id) {
        Topic topic = getTopicById(id);
        topicRepository.delete(topic);
    }
}
