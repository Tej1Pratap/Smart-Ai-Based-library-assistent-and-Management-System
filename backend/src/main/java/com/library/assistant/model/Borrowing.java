package com.library.assistant.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "borrowings")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Borrowing {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
    
    @ManyToOne
    @JoinColumn(name = "book_id", nullable = false)
    private Book book;
    
    private LocalDateTime issueDate = LocalDateTime.now();
    private LocalDateTime dueDate;
    private LocalDateTime returnDate;
    
    private String status; // ACTIVE, RETURNED, OVERDUE
    
    private double fineAmount = 0.0;
    private boolean finePaid = false;
    
    private String paymentId; // Razorpay Payment ID
    private LocalDateTime finePaidDate;
}
