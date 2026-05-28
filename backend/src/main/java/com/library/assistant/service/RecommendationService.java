package com.library.assistant.service;

import com.library.assistant.model.Book;
import com.library.assistant.model.ReadingHistory;
import com.library.assistant.model.User;
import com.library.assistant.repository.BookRepository;
import com.library.assistant.repository.ReadingHistoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class RecommendationService {

    @Autowired
    private ReadingHistoryRepository historyRepository;

    @Autowired
    private BookRepository bookRepository;

    public List<Book> getAIRecommendations(User user) {
        List<ReadingHistory> history = historyRepository.findByUser(user);
        
        if (history.isEmpty()) {
            return bookRepository.findAll().stream()
                    .sorted((a, b) -> b.getBorrowCount().compareTo(a.getBorrowCount()))
                    .limit(10)
                    .collect(Collectors.toList());
        }

        // Count category preferences
        Map<String, Long> categoryWeights = history.stream()
                .map(h -> h.getBook().getCategory())
                .filter(Objects::nonNull)
                .collect(Collectors.groupingBy(c -> c, Collectors.counting()));

        // Find top categories
        List<String> topCategories = categoryWeights.entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                .limit(3)
                .map(Map.Entry::getKey)
                .collect(Collectors.toList());

        // Get books from top categories that haven't been read or bought yet
        Set<Long> readBookIds = history.stream()
                .map(h -> h.getBook().getId())
                .collect(Collectors.toSet());

        return bookRepository.findAll().stream()
                .filter(b -> topCategories.contains(b.getCategory()))
                .filter(b -> !readBookIds.contains(b.getId()))
                .sorted((a, b) -> b.getBorrowCount().compareTo(a.getBorrowCount()))
                .limit(10)
                .collect(Collectors.toList());
    }
}
