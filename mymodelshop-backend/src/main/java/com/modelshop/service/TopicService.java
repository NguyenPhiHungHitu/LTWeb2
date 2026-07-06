package com.modelshop.service;

import com.modelshop.entity.Topic;
import java.util.List;

public interface TopicService {
    List<Topic> getAllTopics();
    Topic getTopicById(Long id);
    Topic getTopicBySlug(String slug);
    Topic createTopic(Topic topic);
    Topic updateTopic(Long id, Topic topic);
    void deleteTopic(Long id);
}
