package cn.grassland.equine.portal.topics.infrastructure.persistence;

import cn.grassland.equine.portal.topics.domain.model.PortalTopic;
import cn.grassland.equine.portal.topics.domain.repository.PortalTopicRepository;
import cn.grassland.equine.portal.topics.infrastructure.persistence.mapper.PortalTopicMapper;
import cn.grassland.equine.portal.topics.infrastructure.persistence.record.PortalTopicRow;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import java.util.List;

public final class MybatisPortalCatalog implements PortalTopicRepository {
    private final PortalTopicMapper mapper;

    public MybatisPortalCatalog(PortalTopicMapper mapper) {
        this.mapper = mapper;
    }

    @Override
    public List<PortalTopic> findPublishedInDisplayOrder() {
        var published = Wrappers.<PortalTopicRow>query()
            .select("slug", "title").eq("published", true).orderByAsc("display_order", "slug");
        return mapper.selectList(published).stream()
            .map(row -> new PortalTopic(row.slug(), row.title())).toList();
    }
}
