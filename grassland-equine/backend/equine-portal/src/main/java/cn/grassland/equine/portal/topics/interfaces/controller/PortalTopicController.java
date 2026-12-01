package cn.grassland.equine.portal.topics.interfaces.controller;

import cn.grassland.equine.contracts.api.Result;
import cn.grassland.equine.portal.topics.application.query.ListPublishedTopics;
import cn.grassland.equine.portal.topics.interfaces.response.PortalTopicModelResponse;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class PortalTopicController {
    private final ListPublishedTopics listTopics;

    public PortalTopicController(ListPublishedTopics listTopics) {
        this.listTopics = listTopics;
    }

    @GetMapping("/api/v1/portal/topics")
    public Result<List<PortalTopicModelResponse>> listPublished() {
        var topics = listTopics.execute().stream().map(PortalTopicModelResponse::from).toList();
        return Result.success(topics);
    }
}
