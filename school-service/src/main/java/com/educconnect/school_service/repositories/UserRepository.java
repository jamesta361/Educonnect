package com.educconnect.school_service.repositories;

import com.educconnect.school_service.entities.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    // Cette méthode permet de trouver un utilisateur par son adresse email
    // Spring Data JPA générera automatiquement la requête SQL correspondante
    User findByEmail(String email);
}