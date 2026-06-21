package com.educconnect.school_service.controllers;

import com.educconnect.school_service.entities.User;
import com.educconnect.school_service.repositories.UserRepository;
import com.educconnect.school_service.services.EmailVerificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EmailVerificationService emailVerificationService;

    @Autowired
    private PasswordEncoder passwordEncoder;

    // --- Étape 1 : Initialisation de l'inscription & Envoi de l'OTP ---
    @PostMapping("/register/init")
    public ResponseEntity<?> initRegister(@RequestBody Map<String, String> request) {
        String email = request.get("email");

        if (email == null || email.trim().isEmpty()) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "L'adresse email est obligatoire.");
            return ResponseEntity.badRequest().body(error);
        }

        if (userRepository.findByEmail(email.trim()) != null) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Erreur : Cet email est déjà utilisé.");
            return ResponseEntity.badRequest().body(error);
        }

        try {
            String otp = emailVerificationService.generateOtp(email.trim());

            try {
                emailVerificationService.sendOtpEmail(email.trim(), otp);
                System.out.println("📩 Email envoyé avec succès à : " + email.trim());
            } catch (Exception mailException) {
                System.out.println("❌ ÉCHEC DE L'ENVOI DU MAIL.");
                System.out.println("🔑 [TEST LOCAL] CODE OTP POUR [" + email.trim() + "] : " + otp);
            }

            Map<String, String> response = new HashMap<>();
            response.put("message", "Un code de vérification a été généré.");
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Erreur interne du serveur lors de l'initialisation.");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    // --- Étape 2 : Vérification de l'OTP & Création du compte avec mot de passe haché ---
    @PostMapping("/register/verify")
    public ResponseEntity<?> verifyAndRegister(@RequestBody Map<String, Object> request) {
        String email = (String) request.get("email");
        String otp = (String) request.get("otp");

        if (email == null || otp == null) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Données manquantes pour la vérification.");
            return ResponseEntity.badRequest().body(error);
        }

        boolean isValid = emailVerificationService.validateOtp(email.trim(), otp.trim());
        if (!isValid) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Le code OTP est incorrect ou a expiré.");
            return ResponseEntity.badRequest().body(error);
        }

        User user = new User();
        user.setNom((String) request.get("nom"));
        user.setEmail(email.trim());
        user.setTelephone((String) request.get("telephone"));
        user.setPassword(passwordEncoder.encode((String) request.get("password")));
        user.setRole("USER");

        User savedUser = userRepository.save(user);

        Map<String, String> response = new HashMap<>();
        response.put("message", "Inscription validée avec succès pour " + savedUser.getEmail());
        return ResponseEntity.ok(response);
    }

    // --- Inscription directe (conservée pour compatibilité) ---
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User user) {
        if (userRepository.findByEmail(user.getEmail()) != null) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Erreur : Cet email est déjà utilisé.");
            return ResponseEntity.badRequest().body(error);
        }
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        User savedUser = userRepository.save(user);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Inscription réussie pour : " + savedUser.getEmail());
        return ResponseEntity.ok(response);
    }

    // --- Connexion ---
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody User loginRequest) {
        User user = userRepository.findByEmail(loginRequest.getEmail());

        if (user != null && passwordEncoder.matches(loginRequest.getPassword(), user.getPassword())) {
            Map<String, String> response = new HashMap<>();
            response.put("role", user.getRole());
            response.put("email", user.getEmail());
            response.put("nom", user.getNom());
            return ResponseEntity.ok(response);
        }

        Map<String, String> errorResponse = new HashMap<>();
        errorResponse.put("error", "Identifiants incorrects");
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(errorResponse);
    }
}
