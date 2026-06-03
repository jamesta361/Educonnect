package com.educconnect.school_service.controllers;

import com.educconnect.school_service.entities.Classroom;
import com.educconnect.school_service.repositories.ClassroomRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/classrooms")
@CrossOrigin(origins = "http://localhost:5173")
public class ClassroomController {

    @Autowired
    private ClassroomRepository classroomRepository;

    // ✅ AJOUT : Résout le POST 405 (Permet de créer et lier une classe à une école)
    @PostMapping
    public ResponseEntity<?> createClassroom(@RequestBody Classroom classroom) {
        if (classroom.getSchool() == null || classroom.getSchool().getId() == null) {
            return ResponseEntity.badRequest().body("Erreur : Une école valide doit être associée.");
        }
        Classroom savedClassroom = classroomRepository.save(classroom);
        return ResponseEntity.ok(savedClassroom);
    }

    // Lister toutes les classes (toutes écoles confondues)
    @GetMapping
    public List<Classroom> getAllClassrooms() {
        return classroomRepository.findAll();
    }

    // Lister les classes spécifiques à une école
    @GetMapping("/school/{schoolId}")
    public List<Classroom> getClassroomsBySchool(@PathVariable Long schoolId) {
        return classroomRepository.findBySchoolId(schoolId);
    }

    // Lister les détails d'une classe spécifique (avec ses fournitures)
    @GetMapping("/{id}")
    public Classroom getClassroomById(@PathVariable Long id) {
        return classroomRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Classe non trouvée"));
    }
}