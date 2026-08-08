package com.educconnect.school_service.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** DTO d'inscription directe — évite le bind Jackson brut de l'entité User (SECU-2). */
public record RegisterRequest(
        @NotBlank(message = "Le nom est obligatoire") String nom,
        @NotBlank @Email(message = "Email invalide") String email,
        @NotBlank @Pattern(regexp = "^\\+237[2568][0-9]{8}$", message = "Téléphone invalide (+2376xxxxxxxx)")
        String telephone,
        @NotBlank @Size(min = 8, message = "Mot de passe >= 8 caractères") String password
) {}
