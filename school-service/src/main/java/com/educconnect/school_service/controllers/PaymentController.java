package com.educconnect.school_service.controllers;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    @PostMapping("/initiate")
    public ResponseEntity<?> initiate(@RequestBody Map<String, Object> request) {
        String operator = (String) request.get("operator");
        String phone    = (String) request.get("phone");
        Object amount   = request.get("amount");

        if (operator == null || phone == null || amount == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Données manquantes"));
        }

        // Simulation d'un appel vers l'API MTN MoMo / Orange Money
        String reference = "EC-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        String timestamp  = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"));

        System.out.printf("💳 [PAYMENT] %s | %s | +237%s | %s XAF | ref=%s%n",
                timestamp, operator.toUpperCase(), phone, amount, reference);

        return ResponseEntity.ok(Map.of(
            "status",    "PENDING",
            "reference", reference,
            "operator",  operator,
            "phone",     "+237" + phone,
            "amount",    amount,
            "message",   "Demande de paiement envoyée. Confirmez sur votre téléphone.",
            "timestamp", timestamp
        ));
    }

    @GetMapping("/status/{reference}")
    public ResponseEntity<?> checkStatus(@PathVariable String reference) {
        // Simulation — en production, appel API opérateur
        return ResponseEntity.ok(Map.of(
            "reference", reference,
            "status", "PENDING",
            "message", "En attente de confirmation du client"
        ));
    }
}
