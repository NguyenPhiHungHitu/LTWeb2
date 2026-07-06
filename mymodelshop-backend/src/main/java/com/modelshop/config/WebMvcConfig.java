package com.modelshop.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

@Configuration
public class WebMvcConfig implements WebMvcConfigurer {

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**")
                .allowedOriginPatterns("*")
                .allowedMethods("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .allowCredentials(true)
                .maxAge(3600);
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // Resolve uploads path correctly whether running from root folder or backend folder
        String userDir = System.getProperty("user.dir");
        Path path = Paths.get(userDir);
        Path uploadPath;
        if (!userDir.endsWith("mymodelshop-backend") && Files.exists(path.resolve("mymodelshop-backend"))) {
            uploadPath = path.resolve("mymodelshop-backend").resolve("uploads");
        } else {
            uploadPath = path.resolve("uploads");
        }

        registry.addResourceHandler("/uploads/**")
                .addResourceLocations(uploadPath.toAbsolutePath().toUri().toString());
    }
}
