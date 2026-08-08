package com.educconnect.school_service.dto;

import jakarta.validation.constraints.NotBlank;

/** DTO de mise à jour de profil — champ nom seulement, jamais de rôle/privilège. */
public record ProfileUpdateRequest(
        @NotBlank(message = "Le nom est obligatoire") String nom
) {}
