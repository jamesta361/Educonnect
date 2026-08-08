package com.educconnect.school_service.repositories;

import com.educconnect.school_service.entities.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
    Optional<Payment> findByReference(String reference);
    Optional<Payment> findByOperatorReference(String operatorReference);
}
