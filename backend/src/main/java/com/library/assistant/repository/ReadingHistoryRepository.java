package com.library.assistant.repository;

import com.library.assistant.model.ReadingHistory;
import com.library.assistant.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ReadingHistoryRepository extends JpaRepository<ReadingHistory, Long> {
    List<ReadingHistory> findByUser(User user);
    List<ReadingHistory> findByBook(com.library.assistant.model.Book book);
}
