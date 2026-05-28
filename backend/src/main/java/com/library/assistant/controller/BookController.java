package com.library.assistant.controller;

import com.library.assistant.model.Book;
import com.library.assistant.model.Favorite;
import com.library.assistant.model.ReadingHistory;
import com.library.assistant.model.Borrowing;
import com.library.assistant.repository.BookRepository;
import com.library.assistant.repository.FavoriteRepository;
import com.library.assistant.repository.ReadingHistoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import com.library.assistant.service.NotificationService;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@RestController
@RequestMapping("/api/books")
@CrossOrigin(origins = "*")
public class BookController {

    @Autowired
    private BookRepository bookRepository;

    @Autowired
    private com.library.assistant.repository.BorrowingRepository borrowingRepository;

    @Autowired
    private FavoriteRepository favoriteRepository;

    @Autowired
    private ReadingHistoryRepository readingHistoryRepository;

    @Autowired
    private NotificationService notificationService;

    @GetMapping
    public List<Book> getAllBooks() {
        List<Book> books = bookRepository.findAll();
        for (Book book : books) {
            if ("PHYSICAL".equals(book.getFormat())) {
                long activeBorrowings = borrowingRepository.findByBook(book).stream()
                    .filter(b -> "ACTIVE".equals(b.getStatus()))
                    .count();
                int totalQty = book.getTotalQuantity() != null ? book.getTotalQuantity() : 1;
                int correctAvail = Math.max(0, totalQty - (int) activeBorrowings);
                
                if (book.getAvailableQuantity() == null || book.getAvailableQuantity() != correctAvail) {
                    book.setAvailableQuantity(correctAvail);
                    if (!"MAINTENANCE".equals(book.getStatus())) {
                        if (correctAvail > 0) {
                            book.setStatus("AVAILABLE");
                        } else {
                            book.setStatus("BORROWED");
                        }
                    }
                    bookRepository.save(book);
                }
            }
            
            if (book.getAvailableQuantity() != null && book.getAvailableQuantity() <= 0) {
                borrowingRepository.findByBook(book).stream()
                    .filter(b -> "ACTIVE".equals(b.getStatus()))
                    .min((b1, b2) -> b1.getDueDate().compareTo(b2.getDueDate()))
                    .ifPresent(earliest -> book.setExpectedReturnDate(earliest.getDueDate().toLocalDate().toString()));
            }
        }
        return books;
    }

    @PostMapping
    public Book addBook(@RequestBody Book book) {
        // Check if book with same title and author already exists
        java.util.Optional<Book> existingBook = bookRepository.findByTitleAndAuthor(book.getTitle(), book.getAuthor());
        
        if (existingBook.isPresent()) {
            Book b = existingBook.get();
            int additional = book.getTotalQuantity() != null ? book.getTotalQuantity() : 1;
            b.setTotalQuantity((b.getTotalQuantity() == null ? 1 : b.getTotalQuantity()) + additional);
            b.setAvailableQuantity((b.getAvailableQuantity() == null ? 1 : b.getAvailableQuantity()) + additional);
            b.setStatus("AVAILABLE"); // New stock makes it available
            return bookRepository.save(b);
        }

        if (book.getTotalQuantity() == null) {
            book.setTotalQuantity(1);
        }
        if (book.getAvailableQuantity() == null) {
            book.setAvailableQuantity(book.getTotalQuantity());
        }
        Book savedBook = bookRepository.save(book);
        notificationService.notifyAllUsers("New book available: " + savedBook.getTitle(), "NEW_BOOK");
        return savedBook;
    }

    @PutMapping("/{id}")
    public Book updateBook(@PathVariable Long id, @RequestBody Book bookDetails) {
        return bookRepository.findById(id).map(book -> {
            book.setTitle(bookDetails.getTitle());
            book.setAuthor(bookDetails.getAuthor());
            book.setDescription(bookDetails.getDescription());
            book.setCategory(bookDetails.getCategory());
            book.setStatus(bookDetails.getStatus());
            book.setImageUrl(bookDetails.getImageUrl());
            book.setFormat(bookDetails.getFormat());
            book.setPdfUrl(bookDetails.getPdfUrl());
            if (bookDetails.getTotalQuantity() != null) {
                // If total changes, calculate diff and apply to available
                int diff = bookDetails.getTotalQuantity() - (book.getTotalQuantity() == null ? 1 : book.getTotalQuantity());
                book.setTotalQuantity(bookDetails.getTotalQuantity());
                int currentAvail = book.getAvailableQuantity() == null ? 1 : book.getAvailableQuantity();
                book.setAvailableQuantity(Math.max(0, currentAvail + diff));
            }
            if (bookDetails.getAvailableQuantity() != null) {
                // If explicitly set, override
                book.setAvailableQuantity(bookDetails.getAvailableQuantity());
            }
            // Automatically correct status based on availability if not MAINTENANCE
            if (book.getAvailableQuantity() != null && !"MAINTENANCE".equals(book.getStatus())) {
                if (book.getAvailableQuantity() > 0) {
                    book.setStatus("AVAILABLE");
                } else {
                    book.setStatus("BORROWED");
                }
            }
            return bookRepository.save(book);
        }).orElseThrow(() -> new RuntimeException("Book not found with id " + id));
    }

    @DeleteMapping("/{id}")
    @Transactional
    public void deleteBook(@PathVariable Long id) {
        bookRepository.findById(id).ifPresent(book -> {
            List<Favorite> favorites = favoriteRepository.findByBook(book);
            favoriteRepository.deleteAll(favorites);

            List<ReadingHistory> readingHistories = readingHistoryRepository.findByBook(book);
            readingHistoryRepository.deleteAll(readingHistories);

            List<Borrowing> borrowings = borrowingRepository.findByBook(book);
            borrowingRepository.deleteAll(borrowings);

            bookRepository.delete(book);
        });
    }

    @GetMapping("/category/{category}")
    public List<Book> getBooksByCategory(@PathVariable String category) {
        return bookRepository.findByCategory(category);
    }
}
