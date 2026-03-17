package com.fitness.aiservice.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.util.Map;

@Service
@Slf4j
public class GeminiService {
    private final WebClient webClient;

    @Value("${gemini.api.url}")
    private String geminiApiUrl;

    @Value("${gemini.api.key}")
    private String geminiApiKey;

    //constructor
    public GeminiService(WebClient.Builder webClientBuilder){
        this.webClient=webClientBuilder.build();
    }

    public String getAnswer(String question){
        log.info("Sending request to Gemini API...");
        
        Map<String,Object> requestBody = Map.of(
                "contents", new Object[]{
                        Map.of("parts",new Object[]{
                                Map.of("text",question)
                        })
                }
        );

        try {
            String response = webClient.post()
                    .uri(geminiApiUrl + geminiApiKey)
                    .header("Content-Type","application/json")
                    .bodyValue(requestBody)
                    .retrieve()
                    .onStatus(HttpStatusCode -> HttpStatusCode.isError(), clientResponse -> {
                        return clientResponse.bodyToMono(String.class)
                                .flatMap(errorBody -> {
                                    log.error("Gemini API Error Status: {}", clientResponse.statusCode());
                                    log.error("Gemini API Error Body: {}", errorBody);
                                    return Mono.error(new RuntimeException("Gemini API error: " + errorBody));
                                });
                    })
                    .bodyToMono(String.class)
                    .block();

            log.info("Successfully received response from Gemini API.");
            return response;
        } catch (Exception e) {
            log.error("Exception while calling Gemini API: {}", e.getMessage());
            throw e;
        }
    }
}
