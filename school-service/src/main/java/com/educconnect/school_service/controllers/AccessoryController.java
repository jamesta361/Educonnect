package com.educconnect.school_service.controllers;

import com.educconnect.school_service.entities.Accessory;
import com.educconnect.school_service.repositories.AccessoryRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/accessories")
public class AccessoryController {

    private final AccessoryRepository accessoryRepository;

    public AccessoryController(AccessoryRepository accessoryRepository) {
        this.accessoryRepository = accessoryRepository;
    }

    @GetMapping
    public ResponseEntity<List<Accessory>> getAll() {
        return ResponseEntity.ok(accessoryRepository.findByAvailableTrue());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Accessory> getById(@PathVariable Long id) {
        return accessoryRepository.findById(id)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Accessory> create(@RequestBody Accessory accessory) {
        return ResponseEntity.ok(accessoryRepository.save(accessory));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody Accessory body) {
        return accessoryRepository.findById(id).map(a -> {
            a.setName(body.getName());
            a.setDescription(body.getDescription());
            a.setPrice(body.getPrice());
            a.setImageUrl(body.getImageUrl());
            a.setCategory(body.getCategory());
            a.setStock(body.getStock());
            a.setAvailable(body.isAvailable());
            return ResponseEntity.ok(accessoryRepository.save(a));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        if (!accessoryRepository.existsById(id)) return ResponseEntity.notFound().build();
        accessoryRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Accessoire supprimé"));
    }
}
