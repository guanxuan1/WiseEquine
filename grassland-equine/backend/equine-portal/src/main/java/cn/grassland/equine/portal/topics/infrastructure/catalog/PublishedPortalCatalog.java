package cn.grassland.equine.portal.topics.infrastructure.catalog;

import cn.grassland.equine.portal.topics.domain.model.PortalTopic;
import cn.grassland.equine.portal.topics.domain.repository.PortalTopicRepository;
import java.util.List;

public final class PublishedPortalCatalog implements PortalTopicRepository {
    private static final List<PortalTopic> TOPICS = List.of(
        new PortalTopic("bloodlines", "种源与血统"),
        new PortalTopic("sunflower", "太阳花马档案"),
        new PortalTopic("pasture", "草原牧养与流通"),
        new PortalTopic("racing", "赛场与冠军马")
    );

    @Override
    public List<PortalTopic> findPublishedInDisplayOrder() {
        return TOPICS;
    }
}
