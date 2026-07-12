package com.educconnect.school_service.controllers;

import com.educconnect.school_service.entities.Order;
import com.educconnect.school_service.entities.Supply;
import com.educconnect.school_service.repositories.OrderRepository;
import com.educconnect.school_service.repositories.SupplyRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderRepository orderRepository;
    private final SupplyRepository supplyRepository;

    public OrderController(OrderRepository orderRepository, SupplyRepository supplyRepository) {
        this.orderRepository = orderRepository;
        this.supplyRepository = supplyRepository;
    }

    @PostMapping
    public ResponseEntity<?> createOrder(@RequestBody OrderRequest req, Authentication auth) {
        if (req.supplyIds() == null || req.supplyIds().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "La liste de fournitures est vide"));
        }
        // Email toujours depuis le JWT, jamais depuis le body (prévient le hijacking de compte)
        String userEmail = auth.getName();

        List<Supply> supplies = supplyRepository.findAllById(req.supplyIds());
        if (supplies.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Aucune fourniture trouvée"));
        }

        BigDecimal total = supplies.stream()
            .map(Supply::getPrice)
            .filter(p -> p != null)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        Order order = new Order();
        order.setUserEmail(userEmail);
        order.setSupplies(supplies);
        order.setTotalPrice(total);
        order.setOrderDate(LocalDateTime.now());
        order.setStatus("PENDING");
        if (req.paymentReference() != null) order.setPaymentReference(req.paymentReference());

        Order saved = orderRepository.save(order);

        return ResponseEntity.ok(Map.of(
            "id", saved.getId(),
            "userEmail", saved.getUserEmail(),
            "totalPrice", saved.getTotalPrice(),
            "itemCount", supplies.size(),
            "status", saved.getStatus(),
            "orderDate", saved.getOrderDate().toString(),
            "message", "Commande enregistrée avec succès"
        ));
    }

    @GetMapping
    public ResponseEntity<List<Order>> getAllOrders() {
        return ResponseEntity.ok(orderRepository.findAll());
    }

    // Retourne uniquement les commandes de l'utilisateur authentifié (plus d'IDOR)
    @GetMapping("/my")
    public ResponseEntity<List<Order>> getMyOrders(Authentication auth) {
        return ResponseEntity.ok(orderRepository.findByUserEmail(auth.getName()));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return orderRepository.findById(id).map(order -> {
            String newStatus = body.get("status");
            if (newStatus == null || !List.of("PENDING", "CONFIRMED", "DELIVERED").contains(newStatus)) {
                return ResponseEntity.badRequest().body(Map.of("error", "Statut invalide"));
            }
            order.setStatus(newStatus);
            orderRepository.save(order);
            return ResponseEntity.ok(Map.of("id", order.getId(), "status", order.getStatus()));
        }).orElse(ResponseEntity.notFound().build());
    }

    record OrderRequest(List<Long> supplyIds, BigDecimal totalAmount, String paymentReference) {}
}
