package cn.grassland.equine.bootstrap;

import cn.grassland.equine.contracts.api.Result;
import jakarta.servlet.DispatcherType;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import tools.jackson.databind.ObjectMapper;

@Configuration(proxyBeanMethods = false)
class PortalSecurityConfiguration {
    private static final String TOPICS = "/api/v1/portal/topics";

    @Bean
    SecurityFilterChain portalRules(HttpSecurity http, ObjectMapper json) {
        http.authorizeHttpRequests(rules -> rules
                .dispatcherTypeMatchers(DispatcherType.ERROR).permitAll()
                .requestMatchers(HttpMethod.GET, TOPICS).permitAll()
                .requestMatchers(HttpMethod.HEAD, TOPICS).permitAll()
                .requestMatchers(HttpMethod.OPTIONS, TOPICS).permitAll()
                .anyRequest().denyAll())
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .exceptionHandling(errors -> errors
                .accessDeniedHandler((request, response, denied) -> reject(request, response, json))
                .authenticationEntryPoint((request, response, missing) -> reject(request, response, json)));
        return http.build();
    }

    private void reject(HttpServletRequest request, HttpServletResponse response, ObjectMapper json) throws IOException {
        // Preserve the read-only catalog's method contract without authorizing future writes.
        boolean catalog = TOPICS.equals(request.getServletPath());
        response.setStatus(catalog ? 405 : 403);
        if (catalog) response.setHeader(HttpHeaders.ALLOW, "GET, HEAD, OPTIONS");
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        var error = catalog ? new Result<Void>("METHOD_NOT_ALLOWED", "此目录仅供读取", null)
            : new Result<Void>("ACCESS_DENIED", "无权访问此资源", null);
        json.writeValue(response.getOutputStream(), error);
    }
}
