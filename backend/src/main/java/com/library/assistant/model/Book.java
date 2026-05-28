package com.library.assistant.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "books")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Book {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private String title;
    private String author;
    
    @Column(length = 2000)
    private String description;
    
    private String imageUrl;
    private String status; // AVAILABLE, BORROWED
    private String category;
    
    private String format; // PHYSICAL, DIGITAL
    private String pdfUrl;
    
    private Integer totalQuantity;
    private Integer availableQuantity;
    
    private Integer borrowCount;
    private java.time.LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (format == null) {
            format = "PHYSICAL";
        }
        if (totalQuantity == null) {
            totalQuantity = 1;
        }
        if (availableQuantity == null) {
            availableQuantity = totalQuantity;
        }
        if (borrowCount == null) {
            borrowCount = 0;
        }
        if (createdAt == null) {
            createdAt = java.time.LocalDateTime.now();
        }
    }

    @Transient
    private String expectedReturnDate;
}
