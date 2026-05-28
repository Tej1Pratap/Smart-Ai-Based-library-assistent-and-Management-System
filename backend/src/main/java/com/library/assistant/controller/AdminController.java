package com.library.assistant.controller;

import com.library.assistant.model.User;
import com.library.assistant.repository.UserRepository;
import com.library.assistant.repository.BookRepository;
import com.library.assistant.repository.BorrowingRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
public class AdminController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private BookRepository bookRepository;

    @Autowired
    private BorrowingRepository borrowingRepository;

    @GetMapping("/stats")
    public Map<String, Object> getStats() {
        List<com.library.assistant.model.Book> allBooks = bookRepository.findAll();
        
        // Category Distribution (Filter nulls to prevent NPE)
        Map<String, Long> categoryStats = allBooks.stream()
            .filter(b -> b.getCategory() != null)
            .collect(java.util.stream.Collectors.groupingBy(com.library.assistant.model.Book::getCategory, java.util.stream.Collectors.counting()));

        // Popular Books (Top 5 by borrow count, with null-safe titles)
        List<Map<String, Object>> popularBooks = allBooks.stream()
            .sorted((a, b) -> (b.getBorrowCount() != null ? b.getBorrowCount() : 0) - (a.getBorrowCount() != null ? a.getBorrowCount() : 0))
            .limit(5)
            .map(b -> {
                java.util.Map<String, Object> map = new java.util.HashMap<>();
                map.put("title", b.getTitle() != null ? b.getTitle() : "Untitled");
                map.put("count", b.getBorrowCount() != null ? b.getBorrowCount() : 0);
                return map;
            })
            .collect(java.util.stream.Collectors.toList());

        java.util.Map<String, Object> stats = new java.util.HashMap<>();
        stats.put("totalBooks", bookRepository.count());
        stats.put("totalUsers", userRepository.count());
        stats.put("digitalBooks", allBooks.stream().filter(b -> "DIGITAL".equals(b.getFormat())).count());
        stats.put("booksIssued", borrowingRepository.count());
        stats.put("overdueBooks", borrowingRepository.findByStatus("ACTIVE").stream()
            .filter(b -> b.getDueDate() != null && java.time.LocalDateTime.now().isAfter(b.getDueDate()))
            .count());
        stats.put("categoryStats", categoryStats);
        stats.put("popularBooks", popularBooks);
        
        return stats;
    }

    @GetMapping("/users")
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @PostMapping("/createUser")
    public Map<String, String> createUser(@RequestBody User user) {
        if (userRepository.findByEmail(user.getEmail()).isPresent()) {
            return Map.of("error", "Email already exists");
        }
        // Ensure role is valid (could be stricter)
        if (user.getRole() == null) user.setRole("USER");
        userRepository.save(user);
        return Map.of("message", "User created successfully by admin");
    }

    @DeleteMapping("/users/{id}")
    public Map<String, String> deleteUser(@PathVariable Long id) {
        userRepository.deleteById(id);
        return Map.of("message", "User deleted successfully");
    }
}
