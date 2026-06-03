package com.educconnect.school_service.controllers;

import com.educconnect.school_service.entities.User;
import com.educconnect.school_service.repositories.UserRepository;
import com.educconnect.school_service.services.EmailVerificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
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

    // --- Étape 1 : Initialisation de l'inscription & Envoi de l'OTP ---
    @PostMapping("/register/init")
    public ResponseEntity<?> initRegister(@RequestBody Map<String, String> request) {
        String email = request.get("email");

        // Validation de la présence de l'email
        if (email == null || email.trim().isEmpty()) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "L'adresse email est obligatoire.");
            return ResponseEntity.badRequest().body(error);
        }

        // Vérification d'unicité de l'email en base de données
        if (userRepository.findByEmail(email.trim()) != null) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Erreur : Cet email est déjà utilisé.");
            return ResponseEntity.badRequest().body(error);
        }

        try {
            // 1. Génération du code OTP à 6 chiffres
            String otp = emailVerificationService.generateOtp(email.trim());

            // 2. Envoi du mail encapsulé pour intercepter une éventuelle erreur SMTP
            try {
                emailVerificationService.sendOtpEmail(email.trim(), otp);
                System.out.println("📩 Email envoyé avec succès à : " + email.trim());
            } catch (Exception mailException) {
                // Si la configuration SMTP dans application.properties échoue, on loggue le code ici
                System.out.println("❌ ÉCHEC DE L'ENVOI DU MAIL (Vérifie tes propriétés SMTP).");
                System.out.println("🔑 [TEST LOCAL] CODE OTP GÉNÉRÉ POUR [" + email.trim() + "] : " + otp);
            }

            // 3. On retourne un succès pour que React passe à l'étape suivante sans crash 500
            Map<String, String> response = new HashMap<>();
            response.put("message", "Un code de vérification a été généré.");
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Erreur interne du serveur lors de l'initialisation.");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    // --- Étape 2 : Vérification de l'OTP & Création définitive du compte ---
    @PostMapping("/register/verify")
    public ResponseEntity<?> verifyAndRegister(@RequestBody Map<String, Object> request) {
        String email = (String) request.get("email");
        String otp = (String) request.get("otp");

        if (email == null || otp == null) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Données manquantes pour la vérification.");
            return ResponseEntity.badRequest().body(error);
        }

        // Validation de l'OTP
        boolean isValid = emailVerificationService.validateOtp(email.trim(), otp.trim());
        if (!isValid) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Le code OTP est incorrect ou a expiré.");
            return ResponseEntity.badRequest().body(error);
        }

        // Reconstruction de l'entité User à partir des données validées
        User user = new User();
        user.setNom((String) request.get("nom"));
        user.setEmail(email.trim());
        user.setTelephone((String) request.get("telephone"));
        user.setPassword((String) request.get("password")); // Rappel : à hacher avec BCrypt plus tard
        user.setRole((String) request.get("role"));

        // Sauvegarde de l'utilisateur finalisé dans PostgreSQL
        User savedUser = userRepository.save(user);

        Map<String, String> response = new HashMap<>();
        response.put("message", "Inscription validée avec succès pour " + savedUser.getEmail());
        return ResponseEntity.ok(response);
    }

    // --- Inscription Directe (Maintenue pour la rétrocompatibilité) ---
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User user) {
        if (userRepository.findByEmail(user.getEmail()) != null) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Erreur : Cet email est déjà utilisé.");
            return ResponseEntity.badRequest().body(error);
        }
        User savedUser = userRepository.save(user);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Inscription réussie pour : " + savedUser.getEmail());
        return ResponseEntity.ok(response);
    }

    // --- Connexion ---
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody User loginRequest) {
        User user = userRepository.findByEmail(loginRequest.getEmail());

        // Vérification brute des identifiants
        if (user != null && user.getPassword().equals(loginRequest.getPassword())) {
            Map<String, String> response = new HashMap<>();
            response.put("role", user.getRole());
            response.put("email", user.getEmail());
            return ResponseEntity.ok(response);
        }

        // Format d'erreur JSON standardisé pour Axios
        Map<String, String> errorResponse = new HashMap<>();
        errorResponse.put("error", "Identifiants incorrects");
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(errorResponse);
    }
}