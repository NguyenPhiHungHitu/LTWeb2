package com.modelshop.controller;

import com.modelshop.dto.response.ApiResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

@RestController
@RequestMapping("/api/upload")
public class FileController {

    private Path getUploadPath() {
        String userDir = System.getProperty("user.dir");
        Path path = Paths.get(userDir);
        if (!userDir.endsWith("mymodelshop-backend") && Files.exists(path.resolve("mymodelshop-backend"))) {
            return path.resolve("mymodelshop-backend").resolve("uploads");
        }
        return path.resolve("uploads");
    }

    @PostMapping
    public ResponseEntity<ApiResponse<String>> uploadFile(@RequestParam("file") MultipartFile file) {
        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Vui lòng chọn file để upload!"));
        }

        try {
            Path uploadPath = getUploadPath();
            File uploadDir = uploadPath.toFile();
            if (!uploadDir.exists()) {
                uploadDir.mkdirs();
            }

            // Get original file extension
            String originalFilename = file.getOriginalFilename();
            String extension = "";
            if (originalFilename != null && originalFilename.contains(".")) {
                extension = originalFilename.substring(originalFilename.lastIndexOf("."));
            }

            // Generate unique filename
            String filename = UUID.randomUUID().toString() + extension;
            Path filePath = uploadPath.resolve(filename);

            // Copy file to uploads folder
            Files.copy(file.getInputStream(), filePath);

            // Return relative url
            String imageUrl = "/uploads/" + filename;
            return ResponseEntity.ok(ApiResponse.success("Upload ảnh thành công!", imageUrl));
        } catch (IOException e) {
            return ResponseEntity.internalServerError().body(ApiResponse.error("Lỗi khi lưu file: " + e.getMessage()));
        }
    }
}
