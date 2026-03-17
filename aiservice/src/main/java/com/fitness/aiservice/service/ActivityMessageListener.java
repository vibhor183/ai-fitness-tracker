package com.fitness.aiservice.service;

import com.fitness.aiservice.model.Activity;
import com.fitness.aiservice.model.Recommendation;
import com.fitness.aiservice.repository.RecommendationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Service;

@Service
@Slf4j
@RequiredArgsConstructor
public class ActivityMessageListener {
    private  final ActivityAIService aiService;
    private final RecommendationRepository recommendationRepository;

    @RabbitListener(queues = "${rabbitmq.queue.name:activity.queue}")
    public void processActivity(Activity activity){
        try {
            log.info("RABBITMQ: Received activity for Processing! ID: {}, Type: {}", activity.getId(), activity.getType());
            Recommendation recommendation = aiService.GenerateRecommendation(activity);
            recommendationRepository.save(recommendation);
            log.info("RABBITMQ: Successfully processed activity and saved recommendation.");
        } catch (Exception e) {
            log.error("RABBITMQ ERROR: Failed to process activity. Error: {}", e.getMessage(), e);
        }
    }
}
