package cn.grassland.equine.bootstrap;

import com.alibaba.cloud.ai.dashscope.api.DashScopeApi;
import com.alibaba.cloud.ai.dashscope.chat.DashScopeChatModel;
import com.alibaba.cloud.ai.dashscope.chat.DashScopeChatOptions;
import org.springframework.ai.chat.model.ChatModel;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.util.Assert;

@Configuration(proxyBeanMethods = false)
@ConditionalOnProperty(name = "equine.ai.enabled", havingValue = "true")
class DashScopeConfiguration {
    @Bean
    ChatModel dashScopeChatModel(@Value("${equine.ai.api-key:}") String apiKey,
                                @Value("${equine.ai.model:}") String model) {
        Assert.hasText(apiKey, "Configure equine.ai.api-key when enabling AI");
        Assert.hasText(model, "Configure equine.ai.model when enabling AI");
        var api = DashScopeApi.builder().apiKey(apiKey).build();
        return DashScopeChatModel.builder().dashScopeApi(api)
            .defaultOptions(DashScopeChatOptions.builder().model(model).build()).build();
    }
}
