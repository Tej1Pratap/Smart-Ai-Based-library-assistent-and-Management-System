package com.library.assistant.controller;

import com.library.assistant.model.Borrowing;
import com.library.assistant.model.Book;
import com.library.assistant.model.User;
import com.library.assistant.repository.BorrowingRepository;
import com.library.assistant.repository.BookRepository;
import com.library.assistant.repository.UserRepository;
import com.library.assistant.service.FineService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/borrowings")
@CrossOrigin(origins = "*")
public class BorrowingController {

    @Autowired
    private BorrowingRepository borrowingRepository;

    @Autowired
    private BookRepository bookRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private com.library.assistant.repository.ReadingHistoryRepository historyRepository;

    @Autowired
    private FineService fineService;

    @GetMapping
    public List<Borrowing> getAllBorrowings() {
        List<Borrowing> all = borrowingRepository.findAll();
        for (Borrowing b : all) {
            if ("ACTIVE".equals(b.getStatus()) && !b.isFinePaid()) {
                double fine = fineService.calculateFine(b);
                if (fine != b.getFineAmount()) {
                    b.setFineAmount(fine);
                    borrowingRepository.save(b);
                }
            }
        }
        return all;
    }

    @GetMapping("/active")
    public List<Borrowing> getActiveBorrowings() {
        List<Borrowing> active = borrowingRepository.findByStatus("ACTIVE");
        for (Borrowing b : active) {
            if (!b.isFinePaid()) {
                double fine = fineService.calculateFine(b);
                if (fine != b.getFineAmount()) {
                    b.setFineAmount(fine);
                    borrowingRepository.save(b);
                }
            }
        }
        return active;
    }

    @PostMapping
    public ResponseEntity<?> issueBook(@RequestBody Map<String, Long> request) {
        Long userId = request.get("userId");
        Long bookId = request.get("bookId");

        Optional<User> user = userRepository.findById(userId);
        Optional<Book> book = bookRepository.findById(bookId);

        if (user.isEmpty() || book.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "User or Book not found"));
        }

        if (book.get().getFormat().equals("PHYSICAL") && (book.get().getAvailableQuantity() == null || book.get().getAvailableQuantity() <= 0)) {
            return ResponseEntity.badRequest().body(Map.of("error", "Book is out of stock for borrowing"));
        }

        Borrowing borrowing = new Borrowing();
        borrowing.setUser(user.get());
        borrowing.setBook(book.get());
        borrowing.setIssueDate(LocalDateTime.now());
        borrowing.setDueDate(LocalDateTime.now().plusDays(14));
        borrowing.setStatus("ACTIVE");

        // Update book status
        Book bookEnt = book.get();
        if (bookEnt.getFormat().equals("PHYSICAL")) {
            int currentAvail = bookEnt.getAvailableQuantity() == null ? 0 : bookEnt.getAvailableQuantity();
            bookEnt.setAvailableQuantity(Math.max(0, currentAvail - 1));
            if (bookEnt.getAvailableQuantity() == 0) {
                bookEnt.setStatus("BORROWED");
            } else {
                bookEnt.setStatus("AVAILABLE");
            }
        }
        bookRepository.save(bookEnt);

        return ResponseEntity.ok(borrowingRepository.save(borrowing));
    }

    @PatchMapping("/{id}/return")
    public ResponseEntity<?> returnBook(@PathVariable Long id) {
        return borrowingRepository.findById(id).map(borrowing -> {
            if ("RETURNED".equals(borrowing.getStatus())) {
                return ResponseEntity.badRequest().body(Map.of("error", "Book already returned"));
            }

            borrowing.setReturnDate(LocalDateTime.now());
            borrowing.setStatus("RETURNED");

            // Update book status
            Book book = borrowing.getBook();
            if (book.getFormat().equals("PHYSICAL")) {
                int currentAvail = book.getAvailableQuantity() == null ? 0 : book.getAvailableQuantity();
                book.setAvailableQuantity(currentAvail + 1);
                book.setStatus("AVAILABLE");
            }
            bookRepository.save(book);

            // Add to Reading History
            try {
                com.library.assistant.model.ReadingHistory history = new com.library.assistant.model.ReadingHistory(
                    borrowing.getUser(), 
                    book, 
                    "FINISHED"
                );
                historyRepository.save(history);
            } catch (Exception e) {
                System.err.println("Failed to write reading history: " + e.getMessage());
            }

            return ResponseEntity.ok(borrowingRepository.save(borrowing));
        }).orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/user/{userId}")
    public List<Borrowing> getUserBorrowings(@PathVariable Long userId) {
        return userRepository.findById(userId)
                .map(user -> {
                    List<Borrowing> borrowings = borrowingRepository.findByUser(user);
                    for (Borrowing b : borrowings) {
                        if ("ACTIVE".equals(b.getStatus()) && !b.isFinePaid()) {
                            double fine = fineService.calculateFine(b);
                            if (fine != b.getFineAmount()) {
                                b.setFineAmount(fine);
                                borrowingRepository.save(b);
                            }
                        }
                    }
                    return borrowings;
                })
                .orElse(List.of());
    }
}
