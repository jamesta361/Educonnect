package com.educconnect.school_service.controllers;

import com.educconnect.school_service.entities.Accessory;
import com.educconnect.school_service.entities.Order;
import com.educconnect.school_service.entities.Supply;
import com.educconnect.school_service.repositories.AccessoryRepository;
import com.educconnect.school_service.repositories.OrderRepository;
import com.educconnect.school_service.repositories.SupplyRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderRepository    orderRepository;
    private final SupplyRepository   supplyRepository;
    private final AccessoryRepository accessoryRepository;

    public OrderController(OrderRepository orderRepository, SupplyRepository supplyRepository,
                           AccessoryRepository accessoryRepository) {
        this.orderRepository     = orderRepository;
        this.supplyRepository    = supplyRepository;
        this.accessoryRepository = accessoryRepository;
    }

    @PostMapping
    public ResponseEntity<?> createOrder(@RequestBody OrderRequest req, Authentication auth) {
        boolean hasSupplies    = req.supplyIds()    != null && !req.supplyIds().isEmpty();
        boolean hasAccessories = req.accessoryIds() != null && !req.accessoryIds().isEmpty();

        if (!hasSupplies && !hasAccessories) {
            return ResponseEntity.badRequest().body(Map.of("error", "Le panier est vide"));
        }

        String userEmail = auth.getName();

        List<Supply> supplies = hasSupplies
            ? supplyRepository.findAllById(req.supplyIds())
            : new ArrayList<>();

        List<Accessory> accessories = hasAccessories
            ? accessoryRepository.findAllById(req.accessoryIds())
            : new ArrayList<>();

        BigDecimal total = BigDecimal.ZERO;
        for (Supply s : supplies)     if (s.getPrice() != null) total = total.add(s.getPrice());
        for (Accessory a : accessories) if (a.getPrice() != null) total = total.add(a.getPrice());

        Order order = new Order();
        order.setUserEmail(userEmail);
        order.setSupplies(supplies);
        order.setAccessories(accessories);
        order.setTotalPrice(total);
        order.setOrderDate(LocalDateTime.now());
        order.setStatus("PENDING");
        if (req.paymentReference() != null) order.setPaymentReference(req.paymentReference());

        Order saved = orderRepository.save(order);

        return ResponseEntity.ok(Map.of(
            "id",            saved.getId(),
            "totalPrice",    saved.getTotalPrice(),
            "itemCount",     supplies.size() + accessories.size(),
            "status",        saved.getStatus(),
            "orderDate",     saved.getOrderDate().toString(),
            "message",       "Commande enregistrée avec succès"
        ));
    }

    @GetMapping
    public ResponseEntity<List<Order>> getAllOrders() {
        return ResponseEntity.ok(orderRepository.findAll());
    }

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

    record OrderRequest(
        List<Long> supplyIds,
        List<Long> accessoryIds,
        BigDecimal totalAmount,
        String paymentReference
    ) {}
}
