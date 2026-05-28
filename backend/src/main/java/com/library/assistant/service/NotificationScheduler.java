package com.library.assistant.service;

import com.library.assistant.model.Borrowing;
import com.library.assistant.repository.BorrowingRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import java.time.LocalDateTime;
import java.util.List;

@Component
public class NotificationScheduler {

    @Autowired
    private BorrowingRepository borrowingRepository;

    @Autowired
    private NotificationService notificationService;

    // Run every day at 10:00 AM
    @Scheduled(cron = "0 0 10 * * ?")
    public void checkDueDates() {
        LocalDateTime tomorrow = LocalDateTime.now().plusDays(1);
        List<Borrowing> dueSoon = borrowingRepository.findByDueDateBeforeAndStatus(tomorrow, "ACTIVE");
        
        for (Borrowing b : dueSoon) {
            if (b.getUser().isNotifyOnDueDate()) {
                String msg = "Reminder: The book '" + b.getBook().getTitle() + "' is due on " + b.getDueDate().toLocalDate();
                notificationService.createNotification(b.getUser(), msg, "DUE_DATE");
            }
        }
    }
}
