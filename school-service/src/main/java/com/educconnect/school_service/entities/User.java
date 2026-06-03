package com.educconnect.school_service.entities;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
@Table(name = "users")
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String password; // N'oublie pas de hasher ce mot de passe avec BCrypt

    @Column(nullable = false)
    private String role; // "ADMIN" ou "USER"
    @Column
    private String nom;
    @Column(nullable = false)
    private String telephone;
}