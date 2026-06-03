package com.educconnect.school_service.dto;

import lombok.Data;

@Data
public class SchoolRequest {
    private String name;
    private String city;
    private String locationWkt; // Exemple : "POINT(11.517 3.848)"
}