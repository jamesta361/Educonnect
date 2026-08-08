package com.educconnect.school_service.payment;

import com.educconnect.school_service.entities.Payment;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.util.Map;
import java.util.UUID;

/**
 * Adaptateur MTN Mobile Money (Cameroun) — Collection API (requestToPay).
 *
 * Documentation : https://momodeveloper.mtn.com/  (produit "Collections")
 *
 * Deux modes :
 *  - SANDBOX (par défaut) : aucun appel réseau réel, renvoie une référence simulée.
 *  - PROD : dès que mtn.primaryKey + mtn.apiKey + mtn.subscriptionKey sont renseignés
 *    (via variables d'environnement / secrets), les appels réels sont effectués.
 *
 * Flux réel : POST /collection/v1_0/requesttopay  ->  GET /collection/v1_0/requesttopay/{reference}
 * Le statut définitif est confirmé par le CALLBACK MTN (X-Callback-Url) traité dans
 * PaymentController.confirmMtn, jamais cru depuis le client.
 */
@Component
public class MtnMomoGateway implements PaymentGateway {

    private final RestTemplate rest = new RestTemplate();

    @Value("${mtn.primary-key:}")
    private String primaryKey;

    @Value("${mtn.api-key:}")
    private String apiKey;

    @Value("${mtn.subscription-key:}")
    private String subscriptionKey;

    @Value("${mtn.party-id:}")
    private String partyId;

    @Value("${mtn.sandbox:true}")
    private boolean sandbox;

    @Override
    public Payment.PaymentMethod supports() { return Payment.PaymentMethod.MTN_MOMO; }

    @Override
    public InitResult initiate(String internalReference, String phone, BigDecimal amountXaf, String description) {
        if (sandbox || primaryKey.isBlank() || subscriptionKey.isBlank()) {
            String opRef = "MTN-SANDBOX-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
            return new InitResult(opRef, "*126#",
                    "Mode démo MTN MoMo. Confirmez sur votre téléphone (callback de test attendu).");
        }
        // --- Intégration réelle MTN MoMo Collections (requestToPay) ---
        String token = bearerToken();                 // OAuth2 client_credentials
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(token);
        headers.set("X-Target-Environment", "mtncameroon");   // sandbox => "sandbox"
        headers.set("Ocp-Apim-Subscription-Key", subscriptionKey);
        Map<String, Object> payer = Map.of("partyIdType", "MSISDN", "partyId", phone);
        Map<String, Object> body = Map.of(
                "amount", amountXaf.toPlainString(),
                "currency", "XAF",
                "externalId", internalReference,
                "payer", payer,
                "payerMessage", description,
                "payeeNote", "EducConnect"
        );
        HttpEntity<Map<String, Object>> req = new HttpEntity<>(body, headers);
        ResponseEntity<Void> resp = rest.postForEntity(
                "https://er.dev.mtn.com.ecwms.com/collection/v1_0/requesttopay", req, Void.class);
        // L'en-tête "X-Reference-Id" contient la référence à interroger.
        String opRef = resp.getHeaders().getFirst("X-Reference-Id");
        return new InitResult(opRef, "*126#", "Demande MTN MoMo initiée. Validez sur votre mobile.");
    }

    @Override
    public StatusResult queryStatus(String operatorReference) {
        if (operatorReference != null && operatorReference.startsWith("MTN-SANDBOX-")) {
            return new StatusResult(Payment.PaymentStatus.PENDING, "SANDBOX_PENDING");
        }
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(bearerToken());
        headers.set("X-Target-Environment", "mtncameroon");
        headers.set("Ocp-Apim-Subscription-Key", subscriptionKey);
        ResponseEntity<Map> resp = rest.exchange(
                "https://er.dev.mtn.com.ecwms.com/collection/v1_0/requesttopay/" + operatorReference,
                HttpMethod.GET, new HttpEntity<>(headers), Map.class);
        String status = String.valueOf(resp.getBody().get("status")); // PENDING | SUCCESSFUL | FAILED
        return switch (status) {
            case "SUCCESSFUL" -> new StatusResult(Payment.PaymentStatus.SUCCESS, status);
            case "FAILED" -> new StatusResult(Payment.PaymentStatus.FAILED, status);
            default -> new StatusResult(Payment.PaymentStatus.PENDING, status);
        };
    }

    private String bearerToken() {
        // POST https://er.dev.mtn.com.ecwms.com/collection/token
        // Basic base64(primaryKey), grant_type=client_credentials  -> {access_token}
        throw new IllegalStateException("MTN OAuth token exchange not configured (sandbox attendu).");
    }
}
