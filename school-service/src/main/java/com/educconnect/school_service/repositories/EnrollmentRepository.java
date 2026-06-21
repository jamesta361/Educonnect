package com.educconnect.school_service.repositories;

import com.educconnect.school_service.entities.Enrollment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface EnrollmentRepository extends JpaRepository<Enrollment, Long> {
    List<Enrollment> findBySchoolId(Long schoolId);
    List<Enrollment> findByParentEmail(String email);
}
