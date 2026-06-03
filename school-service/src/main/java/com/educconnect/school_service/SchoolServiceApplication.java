package com.educconnect.school_service;

import com.educconnect.school_service.repositories.SchoolRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.ComponentScan;

@SpringBootApplication
// ✅ On force Spring à scanner absolument tous tes packages pour activer les routes d'API
@ComponentScan(basePackages = "com.educconnect.school_service")
public class SchoolServiceApplication {

	public static void main(String[] args) {
		SpringApplication.run(SchoolServiceApplication.class, args);
	}

	@Bean
	CommandLineRunner start(SchoolRepository repo) {
		return args -> {
			try {
				System.out.println("Vérification de la base de données...");
				var schools = repo.findAll();

				if (schools.isEmpty()) {
					System.out.println("✅ Connexion réussie ! (La base est accessible mais actuellement vide).");
				} else {
					System.out.println("✅ Connexion réussie ! Liste des écoles trouvées :");
					schools.forEach(s -> System.out.println("   - " + s.getName()));
				}
			} catch (Exception e) {
				System.err.println("❌ ERREUR DE CONNEXION À LA BASE DE DONNÉES :");
				System.err.println("Détail : " + e.getMessage());
			}
		};
	}
}