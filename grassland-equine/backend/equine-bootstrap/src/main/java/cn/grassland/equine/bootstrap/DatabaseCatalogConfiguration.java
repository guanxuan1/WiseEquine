package cn.grassland.equine.bootstrap;

import cn.grassland.equine.portal.topics.domain.repository.PortalTopicRepository;
import cn.grassland.equine.portal.topics.infrastructure.persistence.MybatisPortalCatalog;
import cn.grassland.equine.portal.topics.infrastructure.persistence.mapper.PortalTopicMapper;
import org.mybatis.spring.annotation.MapperScan;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

@Configuration(proxyBeanMethods = false)
@Profile("jdbc")
@MapperScan(basePackageClasses = PortalTopicMapper.class)
class DatabaseCatalogConfiguration {
    @Bean
    PortalTopicRepository databaseCatalog(PortalTopicMapper mapper) {
        return new MybatisPortalCatalog(mapper);
    }
}
