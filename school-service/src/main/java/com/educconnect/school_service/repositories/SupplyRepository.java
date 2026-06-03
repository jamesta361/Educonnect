package com.educconnect.school_service.repositories;

import com.educconnect.school_service.entities.Supply;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SupplyRepository extends JpaRepository<Supply, Long> {

    // Si jamais tu as besoin plus tard de lister les fournitures spécifiques à une classe
    List<Supply> findByClassroomId(Long classroomId);
}