package cn.grassland.equine.portal.topics.domain.repository;

import cn.grassland.equine.portal.topics.domain.model.PortalTopic;
import java.util.List;

public interface PortalTopicRepository {
    List<PortalTopic> findPublishedInDisplayOrder();
}
