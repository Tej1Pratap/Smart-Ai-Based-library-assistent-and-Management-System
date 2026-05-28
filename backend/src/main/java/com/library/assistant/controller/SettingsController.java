package com.library.assistant.controller;

import com.library.assistant.model.User;
import com.library.assistant.model.Notification;
import com.library.assistant.repository.UserRepository;
import com.library.assistant.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/settings")
@CrossOrigin(origins = "*")
public class SettingsController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private NotificationService notificationService;

    @PutMapping("/profile/{userId}")
    public Map<String, String> updateProfile(@PathVariable Long userId, @RequestBody User userData) {
        return userRepository.findById(userId).map(user -> {
            user.setName(userData.getName());
            user.setEmail(userData.getEmail());
            user.setUsername(userData.getUsername());
            userRepository.save(user);
            return Map.of("message", "Profile updated successfully");
        }).orElseThrow(() -> new RuntimeException("User not found"));
    }

    @PutMapping("/notifications/{userId}")
    public Map<String, String> updateNotificationPrefs(@PathVariable Long userId, @RequestBody Map<String, Boolean> prefs) {
        return userRepository.findById(userId).map(user -> {
            if (prefs.containsKey("notifyOnDueDate")) user.setNotifyOnDueDate(prefs.get("notifyOnDueDate"));
            if (prefs.containsKey("notifyOnNewBook")) user.setNotifyOnNewBook(prefs.get("notifyOnNewBook"));
            userRepository.save(user);
            return Map.of("message", "Preferences updated");
        }).orElseThrow(() -> new RuntimeException("User not found"));
    }

    @PutMapping("/theme/{userId}")
    public Map<String, String> updateTheme(@PathVariable Long userId, @RequestBody Map<String, String> theme) {
        return userRepository.findById(userId).map(user -> {
            user.setThemePreference(theme.get("theme"));
            userRepository.save(user);
            return Map.of("message", "Theme updated");
        }).orElseThrow(() -> new RuntimeException("User not found"));
    }

    @PutMapping("/security/{userId}")
    public Map<String, String> updatePassword(@PathVariable Long userId, @RequestBody Map<String, String> passwords) {
        return userRepository.findById(userId).map(user -> {
            String currentPassword = passwords.get("currentPassword");
            String newPassword = passwords.get("newPassword");
            
            if (!user.getPassword().equals(currentPassword)) {
                return Map.of("error", "Incorrect current password");
            }
            
            user.setPassword(newPassword);
            userRepository.save(user);
            return Map.of("message", "Password updated successfully");
        }).orElseThrow(() -> new RuntimeException("User not found"));
    }

    @GetMapping("/notifications/{userId}")
    public List<Notification> getNotifications(@PathVariable Long userId) {
        return userRepository.findById(userId)
                .map(notificationService::getNotificationsForUser)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    @PostMapping("/notifications/read/{notificationId}")
    public void markAsRead(@PathVariable Long notificationId) {
        notificationService.markAsRead(notificationId);
    }
}
