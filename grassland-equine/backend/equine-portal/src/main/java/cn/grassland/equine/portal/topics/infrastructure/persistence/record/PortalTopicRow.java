package cn.grassland.equine.portal.topics.infrastructure.persistence.record;

import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;

@TableName("portal_topic")
public record PortalTopicRow(@TableId String slug, String title) {}
