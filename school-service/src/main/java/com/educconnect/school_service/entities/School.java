package com.educconnect.school_service.entities;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import lombok.Data;
import org.locationtech.jts.geom.Point;
import java.util.List;

@Entity
@Data
@Table(name = "schools")
public class School {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    // ✅ Aligné sur le champ de ta table
    private String city;

    @Column(columnDefinition = "TEXT")
    private String biography;

    // ✅ RECTIFIÉ : Fait correspondre exactement le nom de ta colonne SQL 'image_url'
    @Column(name = "image_url")
    private String imageUrl;

    @JsonIgnore
    @Column(columnDefinition = "geometry(Point, 4326)")
    private Point location;

    @OneToMany(mappedBy = "school", cascade = CascadeType.ALL)
    @JsonManagedReference
    private List<Classroom> classrooms;

    public Double getLatitude() { return location != null ? location.getY() : null; }
    public Double getLongitude() { return location != null ? location.getX() : null; }
}