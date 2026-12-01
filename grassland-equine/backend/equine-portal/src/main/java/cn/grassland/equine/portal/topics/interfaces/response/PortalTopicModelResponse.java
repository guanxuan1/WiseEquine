package cn.grassland.equine.portal.topics.interfaces.response;

import cn.grassland.equine.portal.topics.domain.model.PortalTopic;

public record PortalTopicModelResponse(String slug, String title) {
    public static PortalTopicModelResponse from(PortalTopic topic) {
        return new PortalTopicModelResponse(topic.slug(), topic.title());
    }
}
