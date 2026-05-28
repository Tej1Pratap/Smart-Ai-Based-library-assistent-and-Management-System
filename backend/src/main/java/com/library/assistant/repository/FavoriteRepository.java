package com.library.assistant.repository;

import com.library.assistant.model.Favorite;
import com.library.assistant.model.User;
import com.library.assistant.model.Book;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface FavoriteRepository extends JpaRepository<Favorite, Long> {
    List<Favorite> findByUser(User user);
    Optional<Favorite> findByUserAndBook(User user, Book book);
    void deleteByUserAndBook(User user, Book book);
    List<Favorite> findByBook(Book book);
}
