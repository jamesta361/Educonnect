package com.educconnect.school_service.controllers;

import com.educconnect.school_service.entities.Order;
import com.educconnect.school_service.repositories.OrderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    @Autowired
    private OrderRepository orderRepository;

    @PostMapping
    public Order createOrder(@RequestBody Order order) {
        // Ici, tu pourrais ajouter la logique pour calculer le total
        // basé sur les IDs des fournitures reçus
        return orderRepository.save(order);
    }
}