package com.educconnect.school_service.repositories;

import com.educconnect.school_service.entities.Order;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderRepository extends JpaRepository<Order, Long> {
}