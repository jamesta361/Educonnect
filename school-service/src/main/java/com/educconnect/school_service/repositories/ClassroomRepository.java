package com.educconnect.school_service.repositories;

import com.educconnect.school_service.entities.Classroom;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ClassroomRepository extends JpaRepository<Classroom, Long> {

    // ✅ Spring Data comprend qu'il doit aller dans l'objet 'school'
    // et filtrer par son attribut 'id'.
    List<Classroom> findBySchoolId(Long schoolId);
}