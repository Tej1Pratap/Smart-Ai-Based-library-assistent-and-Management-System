package com.library.assistant.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "users")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, unique = true)
    private String username;
    
    @Column(nullable = false, unique = true)
    private String email;
    
    @Column(nullable = false)
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    private String password;
    
    private String role; // ROLE_USER, ROLE_ADMIN, ROLE_LIBRARIAN
    private String name;
    
    private boolean notifyOnDueDate = true;
    private boolean notifyOnNewBook = true;
    private String themePreference = "midnight";
    
    private String resetToken;
    private java.time.LocalDateTime resetTokenExpiry;
}
