package com.educconnect.school_service.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.Instant;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class EmailVerificationService {

    @Autowired
    private JavaMailSender mailSender;

    // Static : une seule instance, pas de re-seeding à chaque appel
    private static final SecureRandom RNG = new SecureRandom();
    private static final long OTP_TTL_SECONDS = 600; // 10 minutes

    private record OtpEntry(String code, Instant expiresAt) {}

    private final ConcurrentHashMap<String, OtpEntry> otpCache = new ConcurrentHashMap<>();

    public String generateOtp(String email) {
        String otp = String.format("%06d", RNG.nextInt(1_000_000));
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
        // Suppression atomique : garantit qu'un OTP ne peut être consommé qu'une seule fois
        // même en cas de requêtes concurrentes
        OtpEntry[] holder = new OtpEntry[1];
        otpCache.compute(email, (k, entry) -> {
            holder[0] = entry;
            return null; // supprime toujours l'entrée
        });
        OtpEntry entry = holder[0];
        if (entry == null) return false;
        if (Instant.now().isAfter(entry.expiresAt())) return false;
        return entry.code().equals(otp);
    }
}
