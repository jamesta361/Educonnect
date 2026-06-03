package com.educconnect.school_service.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.Random;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class EmailVerificationService {

    @Autowired // 💡 On a enlevé (required = false) pour forcer le vrai envoi
    private JavaMailSender mailSender;

    private final Map<String, String> otpCache = new ConcurrentHashMap<>();

    public String generateOtp(String email) {
        Random random = new Random();
        String otp = String.format("%06d", random.nextInt(1000000));
        otpCache.put(email, otp);
        return otp;
    }

    public void sendOtpEmail(String toEmail, String otp) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(toEmail);
        message.setSubject("Code de vérification - EducConnect");
        message.setText("Bienvenue sur EducConnect !\n\nVoici votre code de vérification à 6 chiffres : " + otp + "\n\nCe code est valide pendant 10 minutes.");

        // C'est cette ligne qui propulse le mail sur le réseau mondial
        mailSender.send(message);
    }

    public boolean validateOtp(String email, String otp) {
        if (otpCache.containsKey(email) && otpCache.get(email).equals(otp)) {
            otpCache.remove(email);
            return true;
        }
        return false;
    }
}