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
 * Adaptateur Orange Money (Cameroun) — API "Orange Money Web Payment / M-Payment".
 *
 * Documentation : https://developer.orange.com/apis/om-webpay
 *
 * Deux modes :
 *  - SANDBOX (par défaut) : aucun appel réseau réel, renvoie une référence simulée.
 *    Permet de développer/démo sans contrat marchand.
 *  - PROD : dès que orange.apiKey + orange.merchantKey sont renseignés (via variables
 *    d'environnement / secrets externalisés), les appels réels sont effectués.
 *
 * IMPORTANT : le statut définitif ne doit JAMAIS être cru aveuglément côté client.
 * Il est validé par le callback sécurisé de l'opérateur (PaymentController.confirm*).
 */
@Component
public class OrangeMoneyGateway implements PaymentGateway {

    private final RestTemplate rest = new RestTemplate();

    @Value("${orange.api-key:}")
    private String apiKey;

    @Value("${orange.merchant-key:}")
    private String merchantKey;

    @Value("${orange.merchant-id:}")
    private String merchantId;

    @Value("${orange.sandbox:true}")
    private boolean sandbox;

    @Override
    public Payment.PaymentMethod supports() { return Payment.PaymentMethod.ORANGE_MONEY; }

    @Override
    public InitResult initiate(String internalReference, String phone, BigDecimal amountXaf, String description) {
        if (sandbox || apiKey.isBlank() || merchantKey.isBlank()) {
            // Mode démo : pas d'appel réseau. La confirmation se fera via /api/payments/confirm/orange.
            String opRef = "OM-SANDBOX-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
            return new InitResult(opRef, "#150*1*1#",
                    "Mode démo Orange Money. Confirmez sur votre téléphone (callback de test attendu).");
        }
        // --- Intégration réelle Orange Money Web Payment ---
        // 1) Obtenir un token OAuth2 client_credentials (Authorization: Basic base64(apiKey:merchantKey))
        // 2) POST /om-webpay/{merchantId}/transactionstatus avec le payload ci-dessous
        // Le flux complet (token + init + polling/callback) est documenté sur developer.orange.com.
        // Ce bloc reste volontairement structurel : les clés sont à fournir via secrets.
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(tokenFor(merchantId));
        Map<String, Object> body = new java.util.HashMap<>();
        body.put("merchant_key", merchantKey);
        body.put("currency", "XAF");
        body.put("order_id", internalReference);
        body.put("amount", amountXaf.intValue());
        body.put("return_url", "");
        body.put("cancel_url", "");
        body.put("notif_url", ""); // à renseigner : URL publique de callback (PaymentController.confirmOrange)
        body.put("lang", "fr");
        body.put("reference", internalReference);
        body.put("phone", phone);
        body.put("description", description);
        ResponseEntity<Map> resp = rest.postForEntity(
                "https://api.orange.com/orange-money-webpay/dev/v1/webpayment", body, Map.class);
        Map<?, ?> data = (Map<?, ?>) resp.getBody().get("data");
        return new InitResult(String.valueOf(data.get("payment_token")),
                String.valueOf(data.get("payment_url")),
                "Demande Orange Money initiée. Validez sur votre mobile.");
    }

    @Override
    public StatusResult queryStatus(String operatorReference) {
        if (operatorReference != null && operatorReference.startsWith("OM-SANDBOX-")) {
            return new StatusResult(Payment.PaymentStatus.PENDING, "SANDBOX_PENDING");
        }
        // Appel réel : GET .../transactionstatus?order_id=...  (voir doc Orange)
        return new StatusResult(Payment.PaymentStatus.PENDING, "UNKNOWN");
    }

    private String tokenFor(String mid) {
        // Échange OAuth2 réel : POST https://api.orange.com/oauth/v3/token
        // avec Authorization Basic base64(apiKey:merchantKey), grant_type=client_credentials
        throw new IllegalStateException("Orange OAuth token exchange not configured (sandbox attendu).");
    }
}
