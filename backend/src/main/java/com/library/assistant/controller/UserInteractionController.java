package com.library.assistant.controller;

import com.library.assistant.model.*;
import com.library.assistant.repository.*;
import com.library.assistant.service.RecommendationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/user")
@CrossOrigin(origins = "*")
public class UserInteractionController {

    @Autowired
    private FavoriteRepository favoriteRepository;

    @Autowired
    private ReadingHistoryRepository historyRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private BookRepository bookRepository;

    @Autowired
    private RecommendationService recommendationService;

    @Autowired
    private BorrowingRepository borrowingRepository;

    @GetMapping("/{userId}/stats")
    public Map<String, Object> getUserStats(@PathVariable Long userId) {
        User user = userRepository.findById(userId).orElse(null);
        if (user == null) return Map.of("error", "User not found");

        long totalBooks = bookRepository.count();
        long activeLoans = borrowingRepository.findAll().stream()
                .filter(b -> b.getUser().getId().equals(userId) && "ACTIVE".equals(b.getStatus()))
                .count();
        long wishlistCount = favoriteRepository.findByUser(user).size();
        long historyCount = historyRepository.findByUser(user).size();

        return Map.of(
            "totalBooks", totalBooks,
            "activeLoans", activeLoans,
            "wishlist", wishlistCount,
            "readHistory", historyCount
        );
    }

    @GetMapping("/{userId}/favorites")
    public List<Book> getFavorites(@PathVariable Long userId) {
        return userRepository.findById(userId)
                .map(user -> favoriteRepository.findByUser(user).stream()
                        .map(Favorite::getBook)
                        .collect(Collectors.toList()))
                .orElse(List.of());
    }

    @PostMapping("/{userId}/favorites/{bookId}")
    public Map<String, String> toggleFavorite(@PathVariable Long userId, @PathVariable Long bookId) {
        User user = userRepository.findById(userId).orElse(null);
        Book book = bookRepository.findById(bookId).orElse(null);
        
        if (user == null || book == null) return Map.of("error", "User or Book not found");

        return favoriteRepository.findByUserAndBook(user, book)
                .map(f -> {
                    favoriteRepository.delete(f);
                    return Map.of("message", "Removed from favorites");
                }).orElseGet(() -> {
                    favoriteRepository.save(new Favorite(user, book));
                    return Map.of("message", "Added to favorites");
                });
    }

    @GetMapping("/{userId}/history")
    public List<ReadingHistory> getHistory(@PathVariable Long userId) {
        return userRepository.findById(userId)
                .map(historyRepository::findByUser)
                .orElse(List.of());
    }

    @PostMapping("/{userId}/history/{bookId}")
    public Map<String, String> addToHistory(@PathVariable Long userId, @PathVariable Long bookId, @RequestBody Map<String, String> request) {
        User user = userRepository.findById(userId).orElse(null);
        Book book = bookRepository.findById(bookId).orElse(null);
        String status = request.getOrDefault("status", "FINISHED");

        if (user == null || book == null) return Map.of("error", "User or Book not found");

        historyRepository.save(new ReadingHistory(user, book, status));
        return Map.of("message", "History updated");
    }

    @GetMapping("/{userId}/recommendations")
    public List<Book> getRecommendations(@PathVariable Long userId) {
        return userRepository.findById(userId)
                .map(recommendationService::getAIRecommendations)
                .orElse(List.of());
    }
}
