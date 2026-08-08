package com.educconnect.school_service.payment;

import com.educconnect.school_service.entities.Order;
import com.educconnect.school_service.entities.Payment;
import com.educconnect.school_service.repositories.OrderRepository;
import com.educconnect.school_service.repositories.PaymentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

/**
 * Orchestration des paiements.
 *
 * Règle de sécurité centrale (corrige l'ancien PaymentController qui simulait tout) :
 *  - une commande (Order) n'est marquée CONFIRMED que lorsque l'opérateur a réellement
 *    confirmé le paiement via son callback sécurisé, jamais sur simple initiation client.
 */
@Service
public class PaymentService {

    private final List<PaymentGateway> gateways;
    private final PaymentRepository paymentRepo;
    private final OrderRepository orderRepo;

    public PaymentService(List<PaymentGateway> gateways,
                          PaymentRepository paymentRepo,
                          OrderRepository orderRepo) {
        this.gateways = gateways;
        this.paymentRepo = paymentRepo;
        this.orderRepo = orderRepo;
    }

    private PaymentGateway gatewayFor(Payment.PaymentMethod method) {
        return gateways.stream()
                .filter(g -> g.supports() == method)
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Opérateur non supporté : " + method));
    }

    /** Initie un paiement pour une commande existante. Renvoie la référence interne + indice USSD. */
    @Transactional
    public Payment initiate(Payment.PaymentMethod method, String userEmail,
                            String phone, BigDecimal amount, Long orderId, String description) {
        if (orderId != null) {
            Order order = orderRepo.findById(orderId)
                    .orElseThrow(() -> new IllegalArgumentException("Commande introuvable : " + orderId));
            // Ne pas laisser initier un paiement d'un montant différent du total de la commande.
            if (order.getTotalPrice() != null && amount.compareTo(order.getTotalPrice()) != 0) {
                throw new IllegalArgumentException(
                        "Montant incohérent : attendu " + order.getTotalPrice() + ", reçu " + amount);
            }
        }
        String internalRef = "EC-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        PaymentGateway.InitResult res = gatewayFor(method).initiate(internalRef, phone, amount, description);

        Payment p = new Payment();
        p.setReference(internalRef);
        p.setOperatorReference(res.operatorReference());
        p.setUserEmail(userEmail);
        p.setMethod(method);
        p.setStatus(Payment.PaymentStatus.PENDING);
        p.setAmount(amount);
        p.setPhone(phone);
        p.setOrderId(orderId);
        paymentRepo.save(p);

        return p;
    }

    /**
     * Confirme un paiement à partir du callback opérateur. C'est LA seule voie qui fait
     * passer une commande en CONFIRMED. On vérifie d'abord auprès de l'opérateur
     * (queryStatus) pour ne pas croire un callback falsifié.
     */
    @Transactional
    public Payment confirm(String internalReference, String callbackPayload) {
        Payment p = paymentRepo.findByReference(internalReference)
                .orElseThrow(() -> new IllegalArgumentException("Référence de paiement inconnue : " + internalReference));
        if (p.getStatus() == Payment.PaymentStatus.SUCCESS) return p; // idempotent

        // Vérification auprès de l'opérateur (anti-fraude : on ne fait pas confiance au corps du callback seul)
        PaymentGateway.StatusResult verified = gatewayFor(p.getMethod()).queryStatus(p.getOperatorReference());
        if (callbackPayload != null) p.setCallbackPayload(callbackPayload);
        p.setStatus(verified.status());
        Payment saved = paymentRepo.save(p);

        if (saved.getStatus() == Payment.PaymentStatus.SUCCESS && saved.getOrderId() != null) {
            orderRepo.findById(saved.getOrderId()).ifPresent(order -> {
                order.setStatus("CONFIRMED");                 // SEcu-3 : payé => confirmé
                order.setPaymentReference(saved.getReference());
                orderRepo.save(order);
            });
        }
        return saved;
    }

    public Payment statusOf(String internalReference) {
        return paymentRepo.findByReference(internalReference)
                .orElseThrow(() -> new IllegalArgumentException("Référence inconnue : " + internalReference));
    }
}
