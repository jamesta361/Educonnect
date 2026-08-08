package com.educconnect.school_service.controllers;

import com.educconnect.school_service.entities.Payment;
import com.educconnect.school_service.payment.PaymentService;
import io.swagger.v3.oas.annotations.Operation;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.Map;

/**
 * Remplace l'ancien PaymentController (simulation pure) par une vraie orchestration
 * Orange Money + MTN MoMo. Les callbacks ({operator}/callback) sont les SEULS endpoints
 * qui valident une commande : ils interrogent l'opérateur avant de marquer SUCCESS.
 */
@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    public record InitRequest(
            @NotNull Payment.PaymentMethod method,
            @Pattern(regexp = "^\\+237[2568][0-9]{8}$", message = "Téléphone invalide (format +2376xxxxxxxx)")
            @NotNull String phone,
            @DecimalMin(value = "50", message = "Montant minimum 50 XAF") @NotNull BigDecimal amount,
            Long orderId,
            String description
    ) {}

    @Operation(summary = "Initier un paiement Orange Money ou MTN MoMo")
    @PostMapping("/initiate")
    public ResponseEntity<?> initiate(@Valid @RequestBody InitRequest req, Authentication auth) {
        String userEmail = auth.getName();
        Payment p = paymentService.initiate(req.method(), userEmail, req.phone(),
                req.amount(), req.orderId(), req.description());
        return ResponseEntity.ok(Map.of(
                "reference", p.getReference(),
                "operatorReference", p.getOperatorReference(),
                "method", p.getMethod(),
                "phone", p.getPhone(),
                "amount", p.getAmount(),
                "status", p.getStatus(),
                "message", "Demande envoyée. Confirmez sur votre mobile.",
                "ussdHint", p.getMethod() == Payment.PaymentMethod.ORANGE_MONEY ? "#150*1*1#" : "*126#"
        ));
    }

    @GetMapping("/status/{reference}")
    public ResponseEntity<?> status(@PathVariable String reference) {
        Payment p = paymentService.statusOf(reference);
        return ResponseEntity.ok(Map.of(
                "reference", p.getReference(),
                "status", p.getStatus(),
                "method", p.getMethod(),
                "amount", p.getAmount()
        ));
    }

    /**
     * Callback de confirmation opérateur (Orange Money). En prod, c'est Orange qui appelle
     * cette URL avec la notification signée. Ici on interroge l'opérateur pour vérifier.
     */
    @PostMapping("/confirm/orange")
    public ResponseEntity<?> confirmOrange(@RequestBody Map<String, Object> payload) {
        String ref = String.valueOf(payload.get("reference") != null ? payload.get("reference")
                : payload.get("order_id"));
        Payment p = paymentService.confirm(ref, payload.toString());
        return ResponseEntity.ok(Map.of("reference", p.getReference(), "status", p.getStatus()));
    }

    @PostMapping("/confirm/mtn")
    public ResponseEntity<?> confirmMtn(@RequestBody Map<String, Object> payload) {
        String ref = String.valueOf(payload.get("externalId") != null ? payload.get("externalId")
                : payload.get("reference"));
        Payment p = paymentService.confirm(ref, payload.toString());
        return ResponseEntity.ok(Map.of("reference", p.getReference(), "status", p.getStatus()));
    }
}
