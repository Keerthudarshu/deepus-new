package com.eduprajna.Controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.*;

@RestController
@RequestMapping("/api/admin/upload")
@CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000"}, allowCredentials = "true")
public class AttachmentUploadController {
    private static final Logger logger = LoggerFactory.getLogger(AttachmentUploadController.class);
    
    @Value("${app.upload.dir:./uploads}")
    private String uploadDir;
    
    @Value("${app.backend-base-url:http://localhost:8080}")
    private String backendBaseUrl;

    @PostMapping("/attachments")
    public ResponseEntity<?> uploadAttachments(@RequestParam("files") MultipartFile[] files) {
        try {
            List<String> uploadedUrls = new ArrayList<>();
            
            // Ensure upload directory exists
            File uploadDirFile = new File(uploadDir);
            if (!uploadDirFile.exists()) {
                uploadDirFile.mkdirs();
            }
            
            for (MultipartFile file : files) {
                if (file.isEmpty()) continue;
                
                // Generate unique filename
                String originalName = file.getOriginalFilename();
                String extension = originalName.substring(originalName.lastIndexOf('.'));
                String filename = System.currentTimeMillis() + "_return_" + UUID.randomUUID().toString() + extension;
                
                // Save file
                String filepath = Paths.get(uploadDir, filename).toString();
                Files.write(Paths.get(filepath), file.getBytes());
                
                // Build full URL that frontend can access
                String fileUrl = backendBaseUrl + "/uploads/" + filename;
                uploadedUrls.add(fileUrl);
                
                logger.info("Uploaded attachment: {} -> {}", filename, fileUrl);
            }
            
            return ResponseEntity.ok(Map.of("files", uploadedUrls, "success", true));
        } catch (IOException e) {
            logger.error("File upload failed", e);
            return ResponseEntity.status(500).body(Map.of("error", "Upload failed: " + e.getMessage()));
        }
    }
}
