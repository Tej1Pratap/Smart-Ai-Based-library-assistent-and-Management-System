package com.library.assistant.service;

import com.library.assistant.model.Borrowing;
import com.library.assistant.model.Notification;
import com.library.assistant.repository.BorrowingRepository;
import com.library.assistant.repository.NotificationRepository;
import com.library.assistant.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@EnableScheduling
public class AiNotificationService {

    @Autowired
    private BorrowingRepository borrowingRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private UserRepository userRepository;

    // Run every day at 10 AM
    @Scheduled(cron = "0 0 10 * * ?")
    public void checkAndNotifyOverdue() {
        LocalDateTime tomorrow = LocalDateTime.now().plusDays(1);
        
        // 1. Due Tomorrow
        List<Borrowing> dueSoon = borrowingRepository.findByDueDateBeforeAndStatus(tomorrow, "ACTIVE");
        for (Borrowing b : dueSoon) {
            String message = "📅 **AI Reminder**: Your book '" + b.getBook().getTitle() + "' is due tomorrow. Please return it to avoid fines!";
            createNotification(b.getUser().getId(), message, "DUE_SOON");
        }

        // 2. Overdue
        List<Borrowing> overdue = borrowingRepository.findByStatus("OVERDUE");
        for (Borrowing b : overdue) {
            String message = "🔴 **Urgent AI Notice**: '" + b.getBook().getTitle() + "' is overdue. Current fine: ₹" + b.getFineAmount();
            createNotification(b.getUser().getId(), message, "OVERDUE");
        }
    }

    private void createNotification(Long userId, String message, String type) {
        userRepository.findById(userId).ifPresent(u -> {
            Notification n = new Notification();
            n.setUser(u);
            n.setMessage(message);
            n.setType(type);
            n.setReadStatus(false);
            n.setTimestamp(LocalDateTime.now());
            notificationRepository.save(n);
        });
    }
}
