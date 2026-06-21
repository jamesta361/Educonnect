package com.educconnect.school_service.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class EmailVerificationService {

    @Autowired
    private JavaMailSender mailSender;

    private record OtpEntry(String code, Instant expiresAt) {}

    private final Map<String, OtpEntry> otpCache = new ConcurrentHashMap<>();
    private static final long OTP_TTL_SECONDS = 600; // 10 minutes

    public String generateOtp(String email) {
        // SecureRandom au lieu de Random — imprévisible cryptographiquement
        SecureRandom rng = new SecureRandom();
        String otp = String.format("%06d", rng.nextInt(1_000_000));
        otpCache.put(email, new OtpEntry(otp, Instant.now().plusSeconds(OTP_TTL_SECONDS)));
        return otp;
    }

    public void sendOtpEmail(String toEmail, String otp) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(toEmail);
        message.setSubject("Code de vérification - EducConnect");
        message.setText("Bienvenue sur EducConnect !\n\nVoici votre code de vérification : " + otp + "\n\nCe code expire dans 10 minutes.");
        mailSender.send(message);
    }

    public boolean validateOtp(String email, String otp) {
        OtpEntry entry = otpCache.get(email);
        if (entry == null) return false;
        // Supprimer l'entrée dans tous les cas (valide ou expiré) — pas de réutilisation
        otpCache.remove(email);
        if (Instant.now().isAfter(entry.expiresAt())) return false;
        return entry.code().equals(otp);
    }
}
