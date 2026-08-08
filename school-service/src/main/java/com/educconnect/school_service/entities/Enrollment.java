package com.educconnect.school_service.entities;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Data
@Table(name = "enrollments")
public class Enrollment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String studentName;
    private String parentName;
    private String parentPhone;
    private String parentEmail;
    private String desiredClass;
    private String status = "PENDING"; // PENDING, ACCEPTED, REJECTED

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "school_id")
    private School school;

    @Column(updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();
}
