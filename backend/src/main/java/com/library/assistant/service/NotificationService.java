package com.library.assistant.service;

import com.library.assistant.model.Notification;
import com.library.assistant.model.User;
import com.library.assistant.repository.NotificationRepository;
import com.library.assistant.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class NotificationService {

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private UserRepository userRepository;

    public void createNotification(User user, String message, String type) {
        Notification notification = new Notification();
        notification.setUser(user);
        notification.setMessage(message);
        notification.setType(type);
        notificationRepository.save(notification);
    }

    public void notifyAllUsers(String message, String type) {
        List<User> users = userRepository.findAll();
        for (User user : users) {
            if (user.isNotifyOnNewBook() || !"NEW_BOOK".equals(type)) {
                createNotification(user, message, type);
            }
        }
    }

    public List<Notification> getNotificationsForUser(User user) {
        return notificationRepository.findByUserOrderByTimestampDesc(user);
    }

    public void markAsRead(Long notificationId) {
        notificationRepository.findById(notificationId).ifPresent(n -> {
            n.setReadStatus(true);
            notificationRepository.save(n);
        });
    }
}
