package cn.grassland.equine.portal.topics.application.query;

import cn.grassland.equine.portal.topics.domain.model.PortalTopic;
import cn.grassland.equine.portal.topics.domain.repository.PortalTopicRepository;
import java.util.List;

public final class ListPublishedTopics {
    private final PortalTopicRepository repository;

    public ListPublishedTopics(PortalTopicRepository repository) {
        this.repository = repository;
    }

    public List<PortalTopic> execute() {
        return repository.findPublishedInDisplayOrder();
    }
}
