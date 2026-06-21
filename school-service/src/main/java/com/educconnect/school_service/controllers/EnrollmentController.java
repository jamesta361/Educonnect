package com.educconnect.school_service.controllers;

import com.educconnect.school_service.entities.Enrollment;
import com.educconnect.school_service.entities.School;
import com.educconnect.school_service.repositories.EnrollmentRepository;
import com.educconnect.school_service.repositories.SchoolRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/enrollments")
public class EnrollmentController {

    private final EnrollmentRepository enrollmentRepo;
    private final SchoolRepository schoolRepo;

    public EnrollmentController(EnrollmentRepository enrollmentRepo, SchoolRepository schoolRepo) {
        this.enrollmentRepo = enrollmentRepo;
        this.schoolRepo = schoolRepo;
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody Map<String, Object> body) {
        Long schoolId = Long.valueOf(body.get("schoolId").toString());
        School school = schoolRepo.findById(schoolId).orElse(null);
        if (school == null) return ResponseEntity.badRequest().body(Map.of("error", "École introuvable"));

        Enrollment e = new Enrollment();
        e.setStudentName((String) body.get("studentName"));
        e.setParentName((String) body.get("parentName"));
        e.setParentPhone((String) body.get("parentPhone"));
        e.setParentEmail((String) body.get("parentEmail"));
        e.setDesiredClass((String) body.get("desiredClass"));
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

    @GetMapping("/my")
    public ResponseEntity<List<Enrollment>> mine(Authentication auth) {
        // email extrait du JWT, jamais depuis les paramètres de l'URL
        String email = auth.getName();
        return ResponseEntity.ok(enrollmentRepo.findByParentEmail(email));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return enrollmentRepo.findById(id).map(e -> {
            e.setStatus(body.get("status"));
            enrollmentRepo.save(e);
            return ResponseEntity.ok(Map.of("message", "Statut mis à jour", "status", e.getStatus()));
        }).orElse(ResponseEntity.notFound().build());
    }
}
