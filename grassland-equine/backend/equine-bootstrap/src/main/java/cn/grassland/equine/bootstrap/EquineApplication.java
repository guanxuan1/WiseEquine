package cn.grassland.equine.bootstrap;

import cn.grassland.equine.portal.topics.application.query.ListPublishedTopics;
import cn.grassland.equine.portal.topics.domain.repository.PortalTopicRepository;
import cn.grassland.equine.portal.topics.infrastructure.catalog.PublishedPortalCatalog;
import cn.grassland.equine.portal.topics.interfaces.controller.PortalTopicController;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.context.annotation.Profile;

@SpringBootApplication
@Import(PortalTopicController.class)
public class EquineApplication {
    public static void main(String[] args) {
        SpringApplication.run(EquineApplication.class, args);
    }

    @Bean
    @Profile("!jdbc")
    PortalTopicRepository publishedCatalog() {
        return new PublishedPortalCatalog();
    }

    @Bean
    ListPublishedTopics listPublishedTopics(PortalTopicRepository repository) {
        return new ListPublishedTopics(repository);
    }
}
