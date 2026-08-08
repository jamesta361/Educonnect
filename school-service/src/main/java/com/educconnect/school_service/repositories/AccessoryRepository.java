package com.educconnect.school_service.repositories;

import com.educconnect.school_service.entities.Accessory;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AccessoryRepository extends JpaRepository<Accessory, Long> {
    List<Accessory> findByAvailableTrue();
}
