package com.library.assistant.controller;

import com.library.assistant.model.User;
import com.library.assistant.repository.UserRepository;
import com.library.assistant.service.EmailService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.time.LocalDateTime;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EmailService emailService;

    @PostMapping("/signup")
    public Map<String, String> signup(@RequestBody User user) {
        if (userRepository.findByEmail(user.getEmail()).isPresent()) {
            return Map.of("error", "Email already exists");
        }
        if (userRepository.findByUsername(user.getUsername()).isPresent()) {
            return Map.of("error", "Username already exists");
        }
        user.setRole("USER");
        if (user.getName() == null) user.setName(user.getUsername());
        userRepository.save(user);
        return Map.of("message", "User registered successfully");
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody User user) {
        Optional<User> userOpt = userRepository.findByEmail(user.getEmail());
        if (userOpt.isPresent() && userOpt.get().getPassword().equals(user.getPassword())) {
            return ResponseEntity.ok(userOpt.get());
        }
        return ResponseEntity.status(401).body(Map.of("error", "Invalid credentials"));
    }

    @PostMapping("/forgot-password")
    public Map<String, String> forgotPassword(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        return userRepository.findByEmail(email).map(user -> {
            String token = UUID.randomUUID().toString();
            user.setResetToken(token);
            user.setResetTokenExpiry(LocalDateTime.now().plusHours(1));
            userRepository.save(user);
            
            String resetLink = "http://localhost:5174/reset-password?token=" + token;
            emailService.sendResetPasswordEmail(email, resetLink);
            
            return Map.of("message", "Reset link has been sent! Please check your email inbox (and spam folder).");
        }).orElse(Map.of("error", "Email not found"));
    }

    @PostMapping("/reset-password")
    public Map<String, String> resetPassword(@RequestBody Map<String, String> request) {
        String token = request.get("token");
        String newPassword = request.get("newPassword");
        
        return userRepository.findByResetToken(token).map(user -> {
            if (user.getResetTokenExpiry().isBefore(LocalDateTime.now())) {
                return Map.of("error", "Token expired");
            }
            
            user.setPassword(newPassword);
            user.setResetToken(null);
            user.setResetTokenExpiry(null);
            userRepository.save(user);
            return Map.of("message", "Password reset successfully");
        }).orElse(Map.of("error", "Invalid token"));
    }
}
