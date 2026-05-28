package com.library.assistant.controller;

import com.library.assistant.service.AiService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;

import java.io.IOException;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/ai-assistant")
@CrossOrigin(origins = "*")
public class AiAssistantController {

    @Autowired
    private AiService aiService;

    @PostMapping("/extract-pdf-text")
    public Map<String, String> extractPdfText(@RequestParam("file") MultipartFile file) {
        Map<String, String> response = new HashMap<>();
        if (file.isEmpty()) {
            response.put("error", "The uploaded file is empty.");
            return response;
        }

        try (PDDocument document = PDDocument.load(file.getInputStream())) {
            PDFTextStripper stripper = new PDFTextStripper();
            String text = stripper.getText(document);
            
            if (text == null || text.trim().isEmpty()) {
                response.put("text", "");
                response.put("warning", "PDF contains no extractable text. It might be scanned. Please use the camera or OCR tool.");
            } else {
                response.put("text", text);
            }
            return response;
        } catch (IOException e) {
            response.put("error", "Failed to extract text: " + e.getMessage());
            return response;
        }
    }

    @PostMapping("/analyze-text")
    public Map<String, String> analyzeText(@RequestBody Map<String, Object> payload) {
        String text = (String) payload.get("text");
        String action = (String) payload.get("action");
        String targetLanguage = (String) payload.get("targetLanguage");

        if (text == null || text.trim().isEmpty()) {
            return Map.of("response", "The extracted text is empty. Please extract or enter text first.");
        }

        String responseText = aiService.getLocalFallbackAiResponse(text, action, targetLanguage);
        return Map.of("response", responseText);
    }
}
