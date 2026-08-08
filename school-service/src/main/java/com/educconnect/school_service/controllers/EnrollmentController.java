package com.educconnect.school_service.controllers;

import com.educconnect.school_service.entities.Enrollment;
import com.educconnect.school_service.entities.School;
import com.educconnect.school_service.repositories.EnrollmentRepository;
import com.educconnect.school_service.repositories.SchoolRepository;
import com.educconnect.school_service.services.EmailVerificationService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/api/enrollments")
public class EnrollmentController {

    private static final Set<String> VALID_STATUSES = Set.of("PENDING", "ACCEPTED", "REJECTED");

    private final EnrollmentRepository enrollmentRepo;
    private final SchoolRepository schoolRepo;
    private final EmailVerificationService emailService;

    public EnrollmentController(EnrollmentRepository enrollmentRepo, SchoolRepository schoolRepo,
                                EmailVerificationService emailService) {
        this.enrollmentRepo = enrollmentRepo;
        this.schoolRepo = schoolRepo;
        this.emailService = emailService;
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody Map<String, Object> body) {
        // Validation schoolId
        Object schoolIdObj = body.get("schoolId");
        if (schoolIdObj == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "schoolId est obligatoire"));
        }
        Long schoolId;
        try {
            schoolId = Long.valueOf(schoolIdObj.toString());
        } catch (NumberFormatException e) {
            return ResponseEntity.badRequest().body(Map.of("error", "schoolId invalide"));
        }

        School school = schoolRepo.findById(schoolId).orElse(null);
        if (school == null) return ResponseEntity.badRequest().body(Map.of("error", "École introuvable"));

        // Validation champs obligatoires
        String studentName = (String) body.get("studentName");
        String parentEmail = (String) body.get("parentEmail");
        String desiredClass = (String) body.get("desiredClass");
        if (studentName == null || studentName.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "studentName est obligatoire"));
        }
        if (parentEmail == null || parentEmail.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "parentEmail est obligatoire"));
        }

        Enrollment e = new Enrollment();
        e.setStudentName(studentName.trim());
        e.setParentName((String) body.getOrDefault("parentName", ""));
        e.setParentPhone((String) body.getOrDefault("parentPhone", ""));
        e.setParentEmail(parentEmail.trim());
        e.setDesiredClass(desiredClass != null ? desiredClass.trim() : "");
        e.setSchool(school);

        Enrollment saved = enrollmentRepo.save(e);
        return ResponseEntity.ok(Map.of(
            "id", saved.getId(),
            "message", "Demande d'inscription enregistrée avec succès",
            "status", saved.getStatus()
        ));
    }

    @GetMapping
    public ResponseEntity<List<Enrollment>> all() {
        return ResponseEntity.ok(enrollmentRepo.findAll());
    }

    @GetMapping("/school/{schoolId}")
    public ResponseEntity<List<Enrollment>> bySchool(@PathVariable Long schoolId) {
        return ResponseEntity.ok(enrollmentRepo.findBySchoolId(schoolId));
    }

    // Email extrait du JWT — impossible de voir les inscriptions d'un autre utilisateur
    @GetMapping("/my")
    public ResponseEntity<List<Enrollment>> mine(Authentication auth) {
        return ResponseEntity.ok(enrollmentRepo.findByParentEmail(auth.getName()));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        String newStatus = body.get("status");
        if (newStatus == null || !VALID_STATUSES.contains(newStatus)) {
            return ResponseEntity.badRequest().body(Map.of("error", "Statut invalide. Valeurs acceptées : PENDING, ACCEPTED, REJECTED"));
        }
        return enrollmentRepo.findById(id).map(e -> {
            e.setStatus(newStatus);
            enrollmentRepo.save(e);
            // Notifier le parent par email (hors PENDING)
            if (!"PENDING".equals(newStatus)) {
                try {
                    emailService.sendStatusEmail(e.getParentEmail(), e.getStudentName(), newStatus);
                } catch (Exception ignored) {
                    // Échec d'envoi email : ne pas bloquer la mise à jour du statut
                }
            }
            return ResponseEntity.ok(Map.of("message", "Statut mis à jour", "status", e.getStatus()));
        }).orElse(ResponseEntity.notFound().build());
    }
}
