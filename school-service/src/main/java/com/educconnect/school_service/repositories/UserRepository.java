package com.educconnect.school_service.repositories;

import com.educconnect.school_service.entities.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    // SECU-4 : recherche insensible à la casse pour éviter les doublons par casse (Foo@x / foo@x)
    User findByEmailIgnoreCase(String email);
}
