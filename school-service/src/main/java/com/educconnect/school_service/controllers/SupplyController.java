package com.educconnect.school_service.controllers;

import com.educconnect.school_service.entities.Supply;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.educconnect.school_service.repositories.SupplyRepository;
import java.util.List;

@RestController
@RequestMapping("/api/supplies")
@CrossOrigin(origins = "http://localhost:5173")
public class SupplyController {

    @Autowired
    private SupplyRepository supplyRepository;

    // ✅ Résout le POST 404 : Permet d'ajouter une fourniture liée à sa classe
    @PostMapping
    public ResponseEntity<?> createSupply(@RequestBody Supply supply) {
        if (supply.getClassroom() == null || supply.getClassroom().getId() == null) {
            return ResponseEntity.badRequest().body("Erreur : Une classe valide doit être associée.");
        }
        Supply savedSupply = supplyRepository.save(supply);
        return ResponseEntity.ok(savedSupply);
    }

    // Récupérer toutes les fournitures
    @GetMapping
    public List<Supply> getAllSupplies() {
        return supplyRepository.findAll();
    }
}