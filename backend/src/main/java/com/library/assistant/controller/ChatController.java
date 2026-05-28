package com.library.assistant.controller;

import com.library.assistant.service.AiService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/chat")
@CrossOrigin(origins = "*")
public class ChatController {

    @Autowired
    private AiService aiService;

    @PostMapping
    public Map<String, String> chat(@RequestBody Map<String, Object> request) {
        String query = (String) request.get("query");
        Long userId = request.get("userId") != null ? Long.valueOf(request.get("userId").toString()) : null;
        java.util.List<Map<String, String>> history = (java.util.List<Map<String, String>>) request.get("history");
        
        String response = aiService.getAiResponse(query, userId, history);
        return Map.of("response", response);
    }

    @PostMapping("/pdf")
    public Map<String, String> chatWithPdf(
            @RequestParam("file") org.springframework.web.multipart.MultipartFile file,
            @RequestParam("query") String query) {
        try (org.apache.pdfbox.pdmodel.PDDocument document = org.apache.pdfbox.pdmodel.PDDocument.load(file.getInputStream())) {
            org.apache.pdfbox.text.PDFTextStripper stripper = new org.apache.pdfbox.text.PDFTextStripper();
            String text = stripper.getText(document);
            String response = aiService.processPdfQuery(text, query);
            return Map.of("response", response);
        } catch (java.io.IOException e) {
            return Map.of("response", "Error processing PDF: " + e.getMessage());
        }
    }
}
