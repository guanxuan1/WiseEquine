package cn.grassland.equine.portal.topics.domain.model;

import java.util.regex.Pattern;

public record PortalTopic(String slug, String title) {
    private static final Pattern SLUG = Pattern.compile("[a-z0-9]+(?:-[a-z0-9]+)*");

    public PortalTopic {
        if (slug == null || !SLUG.matcher(slug).matches()) {
            throw new IllegalArgumentException("A portal topic requires a URL-safe slug");
        }
        if (title == null || title.isBlank()) {
            throw new IllegalArgumentException("A portal topic requires a display title");
        }
    }
}
