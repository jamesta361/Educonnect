package com.educconnect.school_service.controllers;

import com.educconnect.school_service.entities.School;
import com.educconnect.school_service.repositories.SchoolRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/schools")
@CrossOrigin(origins = "http://localhost:5173")
public class SchoolController {

    @Autowired
    private SchoolRepository schoolRepository;

    @GetMapping
    public List<School> getAllSchools() {
        return schoolRepository.findAll();
    }

    @GetMapping("/{id}")
    public School getSchoolById(@PathVariable Long id) {
        return schoolRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("École non trouvée"));
    }

    @PostMapping
    public School createSchool(@RequestBody School school) {
        return schoolRepository.save(school);
    }
    

    @PutMapping("/{id}")
    public School updateSchool(@PathVariable Long id, @RequestBody School schoolDetails) {
        School school = schoolRepository.findById(id).orElseThrow();
        school.setName(schoolDetails.getName());
        school.setCity(schoolDetails.getCity());
        school.setBiography(schoolDetails.getBiography());
        school.setImageUrl(schoolDetails.getImageUrl());
        return schoolRepository.save(school);
    }

    @DeleteMapping("/{id}")
    public void deleteSchool(@PathVariable Long id) {
        schoolRepository.deleteById(id);
    }
}
