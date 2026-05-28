package com.library.assistant.repository;

import com.library.assistant.model.Book;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BookRepository extends JpaRepository<Book, Long> {
    List<Book> findByCategory(String category);
    List<Book> findByStatus(String status);
    java.util.Optional<Book> findByTitleAndAuthor(String title, String author);
}
