package com.library.assistant.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "reading_history")
@Data
@NoArgsConstructor
public class ReadingHistory {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;

    @ManyToOne
    @JoinColumn(name = "book_id")
    private Book book;

    private String status; // "BOUGHT" / "FINISHED"
    private LocalDateTime finishDate = LocalDateTime.now();

    public ReadingHistory(User user, Book book, String status) {
        this.user = user;
        this.book = book;
        this.status = status;
    }
}
