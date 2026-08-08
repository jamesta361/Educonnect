package com.educconnect.school_service.entities;

import jakarta.persistence.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Data
@Table(name = "payments")
public class Payment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Reference interne EducConnect (EC-XXXXXXXX). */
    @Column(nullable = false, unique = true)
    private String reference;

    /** Reference renvoyée par l'opérateur (Orange/MTN) — utile pour réconcilier un callback. */
    @Column(name = "operator_reference")
    private String operatorReference;

    @Column(nullable = false)
    private String userEmail;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PaymentMethod method;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PaymentStatus status = PaymentStatus.PENDING;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal amount;

    /** Numéro de téléphone du payeur, au format international +2376xxxxxxxx. */
    @Column(nullable = false)
    private String phone;

    /** Id de la commande (orders.id) à laquelle ce paiement est lié. */
    @Column(name = "order_id")
    private Long orderId;

    /** Payload brut du callback opérateur, conservé pour audit/tracabilité. */
    @Column(columnDefinition = "TEXT")
    private String callbackPayload;

    @Column(updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    private LocalDateTime updatedAt = LocalDateTime.now();

    @PreUpdate
    void onUpdate() { this.updatedAt = LocalDateTime.now(); }

    public enum PaymentMethod { ORANGE_MONEY, MTN_MOMO }

    public enum PaymentStatus { PENDING, SUCCESS, FAILED, EXPIRED }
}
