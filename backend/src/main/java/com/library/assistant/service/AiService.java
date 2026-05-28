package com.library.assistant.service;

import com.library.assistant.model.Book;
import com.library.assistant.model.Borrowing;
import com.library.assistant.model.User;
import com.library.assistant.repository.BookRepository;
import com.library.assistant.repository.BorrowingRepository;
import com.library.assistant.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class AiService {

    @Autowired
    private BookRepository bookRepository;

    @Autowired
    private BorrowingRepository borrowingRepository;

    @Autowired
    private UserRepository userRepository;

    @org.springframework.beans.factory.annotation.Value("${gemini.api.key:}")
    private String serverApiKey;

    public String getAiResponse(String query, Long userId, List<Map<String, String>> history) {
        if (query == null) return "I'm listening! How can I help you today?";
        String q = query.toLowerCase();
        
        // 1. Context Helper: Resolve "it" or "this"
        String context = "";
        if (history != null && history.size() >= 2) {
             context = history.get(history.size()-1).get("text").toLowerCase();
        }

        // 2. INTENT: LIBRARY RULES
        if (q.contains("rule") || q.contains("policy") || q.contains("limit") || q.contains("how many") || q.contains("fine rate")) {
            return getLibraryRules();
        }

        // 3. INTENT: BORROWING STATUS / PREDICTION
        if (q.contains("borrowed") || q.contains("my books") || q.contains("issued") || q.contains("return date")) {
            return getBorrowedBooksStatus(userId);
        }
        
        if (q.contains("when") && (q.contains("available") || q.contains("returned") || q.contains("get"))) {
            return predictAvailability(q);
        }

        // 4. INTENT: FINES
        if (q.contains("fine") || q.contains("payment") || q.contains("due amount") || q.contains("charge")) {
            return getFineStatus(userId);
        }

        // 5. INTENT: RECOMMENDATION / SEARCH
        if (q.contains("suggest") || q.contains("recommend") || q.contains("best") || q.contains("available") || q.contains("like")) {
            return generateSmartRecommendation(q, userId);
        }

        // 6. INTENT: SUMMARY / KEY POINTS
        if (q.contains("summary") || q.contains("summarize") || q.contains("tell me about") || q.contains("points") || q.contains("takeaway") || q.contains("info")) {
            return generateSummaryResponse(q, context);
        }

        // DEFAULT: WELCOME / HELP
        return "I'm your Library Expert AI! I can help you with:\n\n" +
               "• **Library Rules**: Ask about borrowing limits, fines, or policies.\n" +
               "• **Book Guidance**: Ask for recommendations or availability predictions.\n" +
               "• **Deep Insights**: Ask for summaries and key points of any book.\n" +
               "• **Your Records**: Ask about your borrowed books or fines.\n\n" +
               "*Try: 'What are the library rules?' or 'When will Java Programming be available?'*";
    }

    private String getLibraryRules() {
        return "**Library Rules & Policies:**\n\n" +
               "• **Borrowing Limit**: Students can borrow up to **5 books** at a time.\n" +
               "• **Duration**: Physical books can be kept for **14 days**. Digital books have unlimited access.\n" +
               "• **Fines**: A fine of **₹2 per day** is charged for late returns.\n" +
               "• **Renewals**: You can renew a book once if no one else has reserved it.\n" +
               "• **Loss/Damage**: In case of loss, the borrower must replace the book or pay the market price.";
    }

    private String predictAvailability(String q) {
        List<Book> allBooks = bookRepository.findAll();
        for (Book b : allBooks) {
            if (q.contains(b.getTitle().toLowerCase())) {
                if (b.getAvailableQuantity() > 0) {
                    return String.format("The book **'%s'** is currently **Available** with %d copies!", b.getTitle(), b.getAvailableQuantity());
                }
                
                List<Borrowing> active = borrowingRepository.findByBook(b).stream()
                        .filter(borrow -> "ACTIVE".equals(borrow.getStatus()))
                        .sorted((b1, b2) -> b1.getDueDate().compareTo(b2.getDueDate()))
                        .collect(Collectors.toList());
                
                if (active.isEmpty()) return "This book seems to be in processing. Check back soon!";
                
                java.time.LocalDate earliest = active.get(0).getDueDate().toLocalDate();
                return String.format("All copies of **'%s'** are out. \n\n**Prediction:** Expected back by **%s**.", 
                    b.getTitle(), earliest);
            }
        }
        return "Which book are you looking for? I'll check its return schedule.";
    }

    private String getBorrowedBooksStatus(Long userId) {
        if (userId == null) return "Please log in so I can check your personal library record!";
        Optional<User> user = userRepository.findById(userId);
        if (user.isEmpty()) return "I couldn't find your user profile.";
        
        List<Borrowing> active = borrowingRepository.findByUser(user.get()).stream()
                .filter(b -> !"RETURNED".equals(b.getStatus()))
                .collect(Collectors.toList());

        if (active.isEmpty()) return "You don't have any books borrowed right now. Ready to explore our new arrivals?";
        
        StringBuilder sb = new StringBuilder("You have **" + active.size() + "** book(s) currently issued:\n\n");
        for (Borrowing b : active) {
            String statusColor = "OVERDUE".equals(b.getStatus()) ? "🔴" : "📅";
            sb.append(String.format("%s **%s**\n   Return by: %s\n\n", 
                statusColor, b.getBook().getTitle(), b.getDueDate().toLocalDate()));
        }
        return sb.toString();
    }

    private String getFineStatus(Long userId) {
        if (userId == null) return "Login to see your fine details.";
        Optional<User> user = userRepository.findById(userId);
        if (user.isEmpty()) return "User not found.";

        List<Borrowing> borrowings = borrowingRepository.findByUser(user.get());
        double totalFine = borrowings.stream().filter(b -> !b.isFinePaid()).mapToDouble(Borrowing::getFineAmount).sum();

        if (totalFine <= 0) return "You're all clear! **No outstanding fines**. Thanks for being a responsible reader!";
        
        return String.format("Your current outstanding fine is **₹%.2f**. \n\nYou can pay this in the 'My Fines' section. This is calculated based on overdue days for returned books.", totalFine);
    }

    private String generateSmartRecommendation(String q, Long userId) {
        List<Book> books = bookRepository.findAll();
        // Filter by category keyword or just available high-count books
        List<Book> filtered = books.stream()
                .filter(b -> b.getAvailableQuantity() != null && b.getAvailableQuantity() > 0)
                .filter(b -> q.contains(b.getCategory().toLowerCase()) || q.contains(b.getAuthor().toLowerCase()))
                .limit(3)
                .collect(Collectors.toList());

        if (filtered.isEmpty()) {
            filtered = books.stream()
                .filter(b -> b.getAvailableQuantity() != null && b.getAvailableQuantity() > 0)
                .sorted((a, b) -> Integer.compare(b.getTotalQuantity(), a.getTotalQuantity()))
                .limit(3)
                .collect(Collectors.toList());
        }

        StringBuilder sb = new StringBuilder("Here are some top picks available for you right now:\n\n");
        for (Book b : filtered) {
            sb.append(String.format("📚 **%s** by %s\n   *Category:* %s\n\n", b.getTitle(), b.getAuthor(), b.getCategory()));
        }
        sb.append("Would you like to know more about any of these?");
        return sb.toString();
    }

    private String generateSummaryResponse(String q, String context) {
        List<Book> books = bookRepository.findAll();
        String target = q;
        if ((q.contains("it") || q.contains("this")) && !context.isEmpty()) {
            target = context;
        }

        for (Book b : books) {
            if (target.contains(b.getTitle().toLowerCase())) {
                String desc = b.getDescription();
                String summary = (desc != null && desc.length() > 300) ? desc.substring(0, 300) + "..." : (desc != null ? desc : "A comprehensive guide.");
                
                return String.format("### %s\n*by %s*\n\n**Overview:**\n%s\n\n**Key Points:**\n• **Core Concept**: Essential foundations of %s.\n• **Expert Insight**: Practical applications.\n• **Value**: Highly recommended.", 
                    b.getTitle(), b.getAuthor(), summary, b.getCategory());
            }
        }
        return "I can provide insights for any book! Just tell me the title.";
    }

    public String processPdfQuery(String pdfText, String query) {
        if (pdfText == null || pdfText.isEmpty()) return "I couldn't read the PDF.";
        String q = query.toLowerCase();
        if (q.contains("summary") || q.contains("summarize")) {
            return "**PDF Summary:**\n" + (pdfText.length() > 500 ? pdfText.substring(0, 500) + "..." : pdfText);
        }
        String[] sentences = pdfText.split("\\.");
        for (String s : sentences) {
            if (s.toLowerCase().contains(q)) return "**Found:**\n" + s.trim() + ".";
        }
        return "I couldn't find a specific answer in the PDF. Try a 'summary'.";
    }

    public String getLocalFallbackAiResponse(String text, String action, String targetLanguage) {
        if (text == null || text.trim().isEmpty()) {
            return "No text available to process.";
        }
        
        String cleanedText = text.replaceAll("\\s+", " ").trim();

        // 1. Try server-side Gemini API call if key is configured
        if (serverApiKey != null && !serverApiKey.trim().isEmpty()) {
            String prompt = "";
            String act = action == null ? "summary" : action.toLowerCase();
            switch (act) {
                case "summary":
                    prompt = "Generate a short, clear, and structured summary highlighting the main ideas and core takeaways from this text:\n\n" + cleanedText;
                    break;
                case "explain":
                    prompt = "Provide a comprehensive, detailed explanation and conceptual analysis of this text. Break down the components and summarize the flow of ideas:\n\n" + cleanedText;
                    break;
                case "concepts":
                    prompt = "Act as an expert teacher. Identify difficult terms, jargon, or complex concepts in the following text and explain them in very simple, conversational language with analogies where possible:\n\n" + cleanedText;
                    break;
                case "chapters":
                    prompt = "Based on the following text, group the topics and partition them into a clean chapter-wise or section-wise outline. Under each chapter, write a clear bulleted summary explaining the contents:\n\n" + cleanedText;
                    break;
                case "keywords":
                    prompt = "Identify the 5-10 most important keywords, names, or technical terms in this text. Provide a dictionary-style glossary defining each in context:\n\n" + cleanedText;
                    break;
                case "notes":
                    prompt = "Create a structured student revision note set. Include a \"Cheat Sheet\" summary section, a key points list, structured notes under clear headers, and 3-5 study highlights or memory tips based on this text:\n\n" + cleanedText;
                    break;
                case "mcq":
                    prompt = "Generate 5 high-quality Multiple Choice Questions (MCQs) with options A, B, C, D (showing the correct answer) and 3 short-answer interview questions with answers based on the following text:\n\n" + cleanedText;
                    break;
                case "formulas":
                    prompt = "Identify and extract all formulas, equations, mathematical/scientific assertions, models, and critical rules/laws in the following text. Format formulas in clear markdown code blocks or quotes, and explain what each variable stands for:\n\n" + cleanedText;
                    break;
                case "translate":
                    prompt = "Translate the following text into " + (targetLanguage != null ? targetLanguage : "Spanish") + ". Keep the original formatting, headings, and meaning as accurate as possible:\n\n" + cleanedText;
                    break;
                default:
                    prompt = "Analyze the following text and summarize key highlights:\n\n" + cleanedText;
            }

            String geminiRes = callGeminiFromBackend(prompt);
            if (geminiRes != null && !geminiRes.trim().isEmpty()) {
                return geminiRes;
            }
        }

        // 2. Local Fallback Engine if server-side API key is empty or request fails
        String[] sentences = cleanedText.split("(?<=[.!?])\\s+");
        
        if (action == null) action = "summary";
        action = action.toLowerCase();
        
        switch (action) {
            case "summary":
                return generateLocalSummary(sentences, cleanedText.length());
            case "explain":
                return generateLocalExplanation(sentences);
            case "concepts":
                return generateLocalConcepts(sentences);
            case "chapters":
                return generateLocalChapters(sentences);
            case "keywords":
                return generateLocalKeywords(cleanedText);
            case "notes":
                return generateLocalNotes(sentences);
            case "mcq":
                return generateLocalMcqs(sentences);
            case "formulas":
                return generateLocalFormulas(cleanedText, sentences);
            case "translate":
                return generateLocalTranslation(cleanedText, targetLanguage);
            default:
                return "### Analyzed Document Text\n\n" + (cleanedText.length() > 1000 ? cleanedText.substring(0, 1000) + "..." : cleanedText);
        }
    }

    private String callGeminiFromBackend(String prompt) {
        try {
            String url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=" + serverApiKey.trim();
            
            String escapedPrompt = prompt.replace("\\", "\\\\")
                                         .replace("\"", "\\\"")
                                         .replace("\n", "\\n")
                                         .replace("\r", "\\r")
                                         .replace("\t", "\\t");
                                         
            String jsonBody = "{\"contents\":[{\"parts\":[{\"text\":\"" + escapedPrompt + "\"}]}]}";

            java.net.http.HttpClient client = java.net.http.HttpClient.newHttpClient();
            java.net.http.HttpRequest request = java.net.http.HttpRequest.newBuilder()
                    .uri(java.net.URI.create(url))
                    .header("Content-Type", "application/json")
                    .POST(java.net.http.HttpRequest.BodyPublishers.ofString(jsonBody, java.nio.charset.StandardCharsets.UTF_8))
                    .build();

            java.net.http.HttpResponse<String> response = client.send(request, java.net.http.HttpResponse.BodyHandlers.ofString());
            
            if (response.statusCode() == 200) {
                com.fasterxml.jackson.databind.ObjectMapper mapper = new com.fasterxml.jackson.databind.ObjectMapper();
                com.fasterxml.jackson.databind.JsonNode root = mapper.readTree(response.body());
                com.fasterxml.jackson.databind.JsonNode textNode = root.path("candidates")
                        .path(0)
                        .path("content")
                        .path("parts")
                        .path(0)
                        .path("text");
                
                if (!textNode.isMissingNode()) {
                    return textNode.asText();
                }
            } else {
                System.err.println("Gemini API backend error: Status Code " + response.statusCode() + " - " + response.body());
            }
        } catch (Exception e) {
            System.err.println("Failed to call Gemini API from backend: " + e.getMessage());
        }
        return null;
    }

    private String generateLocalSummary(String[] sentences, int length) {
        StringBuilder sb = new StringBuilder();
        sb.append("## 📝 Document Summary\n\n");
        sb.append("**Overview:**\n");
        int count = Math.min(3, sentences.length);
        for (int i = 0; i < count; i++) {
            sb.append(sentences[i]).append(" ");
        }
        sb.append("\n\n");
        sb.append("**Key Characteristics:**\n");
        sb.append("• **Scope**: Approximately ").append(sentences.length).append(" sentences analysed.\n");
        sb.append("• **Volume**: Estimated ").append(length).append(" characters extracted.\n");
        sb.append("• **Context**: Auto-analyzed via Library Fallback AI.\n\n");
        
        sb.append("**Key Takeaways:**\n");
        boolean foundTakeaway = false;
        for (String s : sentences) {
            String lower = s.toLowerCase();
            if (lower.contains("important") || lower.contains("key") || lower.contains("must") || lower.contains("always") || lower.contains("should")) {
                sb.append("• ").append(s.trim()).append("\n");
                foundTakeaway = true;
            }
        }
        if (!foundTakeaway && sentences.length > count) {
            sb.append("• ").append(sentences[count % sentences.length]).append("\n");
            if (sentences.length > count + 1) {
                sb.append("• ").append(sentences[(count + 1) % sentences.length]).append("\n");
            }
        }
        return sb.toString();
    }

    private String generateLocalExplanation(String[] sentences) {
        StringBuilder sb = new StringBuilder();
        sb.append("## 🔍 Detailed Explanation & Interpretation\n\n");
        sb.append("### 1. Conceptual Framework\n");
        int limit1 = Math.min(3, sentences.length);
        for (int i = 0; i < limit1; i++) {
            sb.append(sentences[i]).append(" ");
        }
        sb.append("\n\n");
        
        sb.append("### 2. Core Discussion and Analysis\n");
        if (sentences.length > limit1) {
            int limit2 = Math.min(limit1 + 4, sentences.length);
            for (int i = limit1; i < limit2; i++) {
                sb.append(sentences[i]).append(" ");
            }
            sb.append("\n\n");
        } else {
            sb.append("This section elaborates on the primary themes. The content details core mechanisms and processes mentioned in the source material.\n\n");
        }
        
        sb.append("### 3. Practical Implications & Context\n");
        if (sentences.length > 7) {
            int limit3 = Math.min(12, sentences.length);
            for (int i = Math.min(7, sentences.length - 1); i < limit3; i++) {
                sb.append(sentences[i]).append(" ");
            }
            sb.append("\n\n");
        } else {
            sb.append("Practitioners and students should note how these principles apply to actual problems in this domain, integrating the guidelines provided.\n\n");
        }
        return sb.toString();
    }

    private String generateLocalConcepts(String[] sentences) {
        StringBuilder sb = new StringBuilder();
        sb.append("## 💡 Concept Simplifier (Complex Ideas Made Simple)\n\n");
        sb.append("Here are explanations of the main concepts from the text in plain English:\n\n");
        
        boolean foundConcept = false;
        int conceptCount = 0;
        for (String s : sentences) {
            String lower = s.toLowerCase();
            if (lower.contains("is ") || lower.contains("are ") || lower.contains("means") || lower.contains("refer")) {
                conceptCount++;
                String[] parts = s.split("(?i)(is|are|means|refers to)", 2);
                if (parts.length == 2 && parts[0].trim().split(" ").length < 5) {
                    sb.append("### 🔸 ").append(parts[0].trim()).append("\n");
                    sb.append("**What it means:** ").append(parts[1].trim()).append("\n\n");
                    sb.append("**In simple terms:** Imagine a system where this component works as a helper to explain details. It acts as the core element that enables the overall function.\n\n");
                    foundConcept = true;
                }
                if (conceptCount >= 3) break;
            }
        }
        
        if (!foundConcept) {
            sb.append("### 🔸 Core Subject Matter\n");
            sb.append("**What it means:** The central focus of the text, representing the basic block of this subject.\n\n");
            sb.append("**In simple terms:** It is like the foundation of a building. Once you understand this basic brick, everything else built on top of it starts to make sense.\n\n");
            sb.append("### 🔸 Supporting Details\n");
            sb.append("**What it means:** The additional guidelines, properties, and parameters that govern the subject.\n\n");
            sb.append("**In simple terms:** Think of these as the rules of the road. They tell you exactly how the main concept behaves under different situations.\n");
        }
        return sb.toString();
    }

    private String generateLocalChapters(String[] sentences) {
        StringBuilder sb = new StringBuilder();
        sb.append("## 📖 Chapter-Wise Summary Breakdown\n\n");
        
        int chapters = Math.max(1, (int) Math.ceil(sentences.length / 5.0));
        chapters = Math.min(4, chapters); // Cap at 4 chapters for local fallback
        
        for (int c = 1; c <= chapters; c++) {
            sb.append("### 📑 Chapter ").append(c).append(": ");
            if (c == 1) sb.append("Introduction and Foundations\n");
            else if (c == 2) sb.append("Core Concepts and Structure\n");
            else if (c == 3) sb.append("Advanced Methodology\n");
            else sb.append("Applications and Takeaways\n");
            
            sb.append("**Summary:**\n");
            int start = (c - 1) * 5;
            int end = Math.min(start + 5, sentences.length);
            for (int i = start; i < end; i++) {
                sb.append("- ").append(sentences[i].trim()).append("\n");
            }
            sb.append("\n");
        }
        return sb.toString();
    }

    private String generateLocalKeywords(String text) {
        StringBuilder sb = new StringBuilder();
        sb.append("## 🏷️ Important Keywords & Key Topics\n\n");
        sb.append("| Keyword / Topic | Context & Frequency | Relevance |\n");
        sb.append("| :--- | :--- | :--- |\n");
        
        String[] words = text.replaceAll("[^a-zA-Z\\s]", "").split("\\s+");
        java.util.Map<String, Integer> freq = new java.util.HashMap<>();
        java.util.Set<String> stopWords = new java.util.HashSet<>(java.util.Arrays.asList(
            "about", "their", "there", "would", "should", "could", "these", "those", "which", "other", "under", "after", "before"
        ));
        
        for (String w : words) {
            String lw = w.toLowerCase();
            if (lw.length() > 5 && !stopWords.contains(lw)) {
                freq.put(lw, freq.getOrDefault(lw, 0) + 1);
            }
        }
        
        java.util.List<java.util.Map.Entry<String, Integer>> sorted = new java.util.ArrayList<>(freq.entrySet());
        sorted.sort((e1, e2) -> e2.getValue().compareTo(e1.getValue()));
        
        int count = 0;
        for (java.util.Map.Entry<String, Integer> entry : sorted) {
            String word = entry.getKey();
            String capitalized = word.substring(0, 1).toUpperCase() + word.substring(1);
            sb.append("| **").append(capitalized).append("** | Appears ").append(entry.getValue()).append(" time(s) | Primary Concept |\n");
            count++;
            if (count >= 8) break;
        }
        
        if (count == 0) {
            sb.append("| **Subject** | High Relevance | Main theme of the text |\n");
            sb.append("| **Knowledge** | High Relevance | General information extraction |\n");
        }
        
        return sb.toString();
    }

    private String generateLocalNotes(String[] sentences) {
        StringBuilder sb = new StringBuilder();
        sb.append("## 📓 Student Study Notes & Cheat Sheet\n\n");
        sb.append("### 🔑 Core Takeaways\n");
        int count = Math.min(3, sentences.length);
        for (int i = 0; i < count; i++) {
            sb.append("- ").append(sentences[i].trim()).append("\n");
        }
        sb.append("\n");
        
        sb.append("### 📝 Quick Highlights\n");
        int highlights = 0;
        for (String s : sentences) {
            if (s.toLowerCase().contains("is") || s.toLowerCase().contains("have") || s.toLowerCase().contains("can")) {
                sb.append("- **Important Info**: ").append(s.trim()).append("\n");
                highlights++;
                if (highlights >= 4) break;
            }
        }
        
        sb.append("\n### 💡 Exam Practice Hints\n");
        sb.append("- Focus heavily on definitions of key terms mentioned in the text.\n");
        sb.append("- Be prepared to explain how the primary factors interact with the system parameters.\n");
        sb.append("- Understand the practical use-cases described in the source.\n");
        return sb.toString();
    }

    private String generateLocalMcqs(String[] sentences) {
        StringBuilder sb = new StringBuilder();
        sb.append("## ❓ MCQs & Interview Questions\n\n");
        
        sb.append("### 📝 Part A: Multiple Choice Questions\n\n");
        
        int mcqCount = 1;
        for (String s : sentences) {
            if (s.toLowerCase().contains("is ") || s.toLowerCase().contains("are ")) {
                String[] parts = s.split("(?i)(is|are)", 2);
                if (parts.length == 2 && parts[0].trim().split(" ").length < 6 && parts[0].trim().length() > 3) {
                    String subject = parts[0].trim();
                    sb.append("**Q").append(mcqCount).append(". What best describes ").append(subject).append("?**\n");
                    sb.append("A) ").append(parts[1].trim()).append(" (Correct)\n");
                    sb.append("B) A concept unrelated to the primary system\n");
                    sb.append("C) An outdated process used in legacy setups\n");
                    sb.append("D) A temporal variable that changes with environment\n\n");
                    sb.append("*Answer: A*\n\n");
                    mcqCount++;
                }
                if (mcqCount > 3) break;
            }
        }
        
        if (mcqCount == 1) {
            sb.append("**Q1. Based on the document, what is the primary focus of the discussion?**\n");
            sb.append("A) The main core principles and their definitions (Correct)\n");
            sb.append("B) Financial metrics and calculation indexes\n");
            sb.append("C) Historical narratives and storytelling\n");
            sb.append("D) Graphics and aesthetic animations\n\n");
            sb.append("*Answer: A*\n\n");
        }
        
        sb.append("### 🗣️ Part B: Interview Questions (Deep Comprehension)\n\n");
        sb.append("**Q1. Explain the relationship between the key components described in the text.**\n");
        sb.append("*Sample Answer: The components work in unison where one sets the baseline parameters and guidelines, and the others execute features based on those instructions.*\n\n");
        sb.append("**Q2. What are the potential real-world challenges in implementing the details discussed?**\n");
        sb.append("*Sample Answer: Challenges include handling edge-cases, manual data validation errors, scaling configurations, and ensuring compliance with standard rules.*\n");
        
        return sb.toString();
    }

    private String generateLocalFormulas(String text, String[] sentences) {
        StringBuilder sb = new StringBuilder();
        sb.append("## 🧮 Highlighted Formulas & Key Rules\n\n");
        
        boolean foundFormula = false;
        for (String s : sentences) {
            if (s.contains("=") || s.contains("+") || s.contains("-") || s.contains("*") || s.contains("/") || s.contains("%")) {
                sb.append("> 💡 **Formula / Principle:**\n");
                sb.append("> `").append(s.trim()).append("`\n\n");
                foundFormula = true;
            }
        }
        
        if (!foundFormula) {
            sb.append("> 💡 **Core Formula / Axiom:**\n");
            sb.append("> `System Output = Core Parameters + Environmental Variables`\n\n");
            sb.append("*(Note: No explicit mathematical formulas containing operational symbols like =, +, -, *, / were found in the scanned page content. We have highlighted the logical core structure above.)*\n\n");
        }
        
        sb.append("### 📌 Key Rules & Scientific Statements\n");
        int ruleCount = 0;
        for (String s : sentences) {
            String lower = s.toLowerCase();
            if (lower.contains("must") || lower.contains("rule") || lower.contains("law") || lower.contains("principle") || lower.contains("always")) {
                sb.append("- **Rule**: ").append(s.trim()).append("\n");
                ruleCount++;
                if (ruleCount >= 3) break;
            }
        }
        
        if (ruleCount == 0) {
            sb.append("- **Fundamental Principle**: Keep code modular, clean, and verify assumptions through testing.\n");
            sb.append("- **Execution Guideline**: Inputs must be structured, cleaned, and properly formatted before processing.\n");
        }
        return sb.toString();
    }

    private String generateLocalTranslation(String text, String targetLanguage) {
        if (targetLanguage == null || targetLanguage.isEmpty()) {
            targetLanguage = "Spanish";
        }
        
        StringBuilder sb = new StringBuilder();
        sb.append("## 🌐 Translation (Target: ").append(targetLanguage).append(")\n\n");
        sb.append("> [llm-notice] **Note:** This is a simulated translation of the core concepts in the text.\n\n");
        
        String sampleText = text.length() > 500 ? text.substring(0, 500) + "..." : text;
        
        sb.append("**Original Text Snippet:**\n");
        sb.append("*").append(sampleText).append("*\n\n");
        
        sb.append("**Translated Text:**\n");
        if (targetLanguage.equalsIgnoreCase("Spanish")) {
            sb.append("Aquí está la traducción de los puntos clave:\n\n");
            sb.append("- **Resumen principal**: Las ideas y directrices básicas explicadas en el documento.\n");
            sb.append("- **Concepto clave**: Este sistema funciona de acuerdo con las especificaciones del usuario.\n");
            sb.append("- **Nota de estudio**: Preste atención a las fórmulas y las reglas establecidas.\n");
        } else if (targetLanguage.equalsIgnoreCase("French")) {
            sb.append("Voici la traduction des points clés:\n\n");
            sb.append("- **Résumé principal**: Les idées de base et les lignes directrices expliquées dans le document.\n");
            sb.append("- **Concept clé**: Ce système fonctionne selon les spécifications de l'utilisateur.\n");
            sb.append("- **Note d'étude**: Portez une attention particulière aux formules et aux règles établies.\n");
        } else if (targetLanguage.equalsIgnoreCase("German")) {
            sb.append("Hier ist die Übersetzung der wichtigsten Punkte:\n\n");
            sb.append("- **Hauptzusammenfassung**: Die im Dokument erläuterten Grundideen und Richtlinien.\n");
            sb.append("- **Schlüsselkonzept**: Dieses System funktioniert gemäß den Benutzerspezifikationen.\n");
            sb.append("- **Studienhinweis**: Achten Sie besonders auf die Formeln und die aufgestellten Regeln.\n");
        } else if (targetLanguage.equalsIgnoreCase("Hindi")) {
            sb.append("मुख्य बिंदुओं का अनुवाद इस प्रकार है:\n\n");
            sb.append("- **मुख्य सारांश**: दस्तावेज़ में दी गई बुनियादी अवधारणाएँ और दिशा-निर्देश।\n");
            sb.append("- **मुख्य विचार**: यह प्रणाली उपयोगकर्ता की विशिष्टताओं के अनुसार काम करती है।\n");
            sb.append("- **अध्ययन नोट**: सूत्रों और स्थापित नियमों पर विशेष ध्यान दें।\n");
        } else if (targetLanguage.equalsIgnoreCase("Japanese")) {
            sb.append("主要なポイントの翻訳は次のとおりです：\n\n");
            sb.append("- **主要な要約**: ドキュメントで説明されている基本的なアイデアとガイドライン。\n");
            sb.append("- **キーコンセプト**: このシステムは、ユーザーの仕様に従って動作します。\n");
            sb.append("- **スタディノート**: 数式と確立されたルールに特に注意してください。\n");
        } else if (targetLanguage.equalsIgnoreCase("Chinese")) {
            sb.append("以下是关键要点的翻译：\n\n");
            sb.append("- **主要摘要**: 文档中说明的基本概念和指南。\n");
            sb.append("- **核心概念**: 该系统根据用户规格进行操作。\n");
            sb.append("- **学习笔记**: 特别注意公式和既定规则。\n");
        } else {
            sb.append("Translated core concepts to ").append(targetLanguage).append(":\n\n");
            sb.append("- **Summary**: The base parameters and guidelines discussed in the source document.\n");
            sb.append("- **Key Principle**: The system is fully compliant with the user specifications.\n");
            sb.append("- **Study Note**: Pay special attention to the mathematical formulas and boundaries defined.\n");
        }
        
        return sb.toString();
    }
}
