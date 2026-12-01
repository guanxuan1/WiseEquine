CREATE TABLE portal_topic (
    slug VARCHAR(64) NOT NULL PRIMARY KEY,
    title VARCHAR(120) NOT NULL,
    published BOOLEAN NOT NULL,
    display_order INTEGER NOT NULL
);

INSERT INTO portal_topic (slug, title, published, display_order) VALUES
    ('bloodlines', '种源与血统', TRUE, 10),
    ('sunflower', '太阳花马档案', TRUE, 20),
    ('pasture', '草原牧养与流通', TRUE, 30),
    ('racing', '赛场与冠军马', TRUE, 40);
