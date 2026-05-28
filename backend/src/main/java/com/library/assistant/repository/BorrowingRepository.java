package com.library.assistant.repository;

import com.library.assistant.model.Borrowing;
import com.library.assistant.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface BorrowingRepository extends JpaRepository<Borrowing, Long> {
    List<Borrowing> findByUser(User user);
    List<Borrowing> findByBook(com.library.assistant.model.Book book);
    List<Borrowing> findByStatus(String status);
    List<Borrowing> findByDueDateBeforeAndStatus(LocalDateTime date, String status);
}
