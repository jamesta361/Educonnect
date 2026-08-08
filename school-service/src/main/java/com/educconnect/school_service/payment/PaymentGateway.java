package com.educconnect.school_service.payment;

import com.educconnect.school_service.entities.Payment;
import java.math.BigDecimal;

/**
 * Contrat commun à tous les opérateurs de paiement mobile (Orange Money, MTN MoMo).
 * Chaque adaptateur sait initier un paiement et interroger son statut auprès de l'opérateur.
 */
public interface PaymentGateway {

    /** Code opérateur (ORANGE_MONEY / MTN_MOMO) géré par cet adaptateur. */
    Payment.PaymentMethod supports();

    /** Lance une demande de paiement. Renvoie la référence opérateur + l'URL/ussd éventuelle. */
    InitResult initiate(String internalReference, String phone, BigDecimal amountXaf, String description);

    /** Interroge le statut réel du paiement auprès de l'opérateur. */
    StatusResult queryStatus(String operatorReference);

    record InitResult(String operatorReference, String ussdHint, String message) {}
    record StatusResult(Payment.PaymentStatus status, String rawStatus) {}
}
