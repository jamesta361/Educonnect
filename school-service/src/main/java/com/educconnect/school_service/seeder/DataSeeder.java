package com.educconnect.school_service.seeder;

import com.educconnect.school_service.entities.Classroom;
import com.educconnect.school_service.entities.School;
import com.educconnect.school_service.entities.Supply;
import com.educconnect.school_service.repositories.ClassroomRepository;
import com.educconnect.school_service.repositories.SchoolRepository;
import com.educconnect.school_service.repositories.SupplyRepository;
import org.locationtech.jts.geom.Coordinate;
import org.locationtech.jts.geom.GeometryFactory;
import org.locationtech.jts.geom.Point;
import org.locationtech.jts.geom.PrecisionModel;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
public class DataSeeder implements ApplicationRunner {

    private final SchoolRepository schoolRepo;
    private final ClassroomRepository classroomRepo;
    private final SupplyRepository supplyRepo;
    private final GeometryFactory gf = new GeometryFactory(new PrecisionModel(), 4326);

    public DataSeeder(SchoolRepository schoolRepo, ClassroomRepository classroomRepo, SupplyRepository supplyRepo) {
        this.schoolRepo = schoolRepo;
        this.classroomRepo = classroomRepo;
        this.supplyRepo = supplyRepo;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (schoolRepo.count() > 0) return;

        /* ── YAOUNDÉ ── */

        School lgl = addSchool(
            "Lycée Général Leclerc",
            "Yaoundé",
            "Fondé en 1952, le Lycée Général Leclerc est l'établissement public le plus prestigieux du Cameroun. " +
            "Il s'étend sur 35 hectares dans le quartier de Ngoa Ekélé à Yaoundé III et accueille plus de 9 000 élèves " +
            "du premier et du second cycle. Ses résultats exceptionnels au Baccalauréat en font une référence nationale.",
            "https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=800&q=80",
            11.5021, 3.8520
        );
        addClassrooms(lgl, List.of(
            new String[]{"6ème A",   suppliesFrancophone("sixieme")},
            new String[]{"6ème B",   suppliesFrancophone("sixieme")},
            new String[]{"5ème A",   suppliesFrancophone("cinquieme")},
            new String[]{"4ème",     suppliesFrancophone("quatrieme")},
            new String[]{"3ème A",   suppliesFrancophone("troisieme")},
            new String[]{"2nde C",   suppliesFrancophone("seconde")},
            new String[]{"1ère C",   suppliesFrancophone("premiere")},
            new String[]{"Tle C",    suppliesFrancophone("terminale")},
            new String[]{"Tle A4",   suppliesFrancophone("terminale")}
        ));

        School vogt = addSchool(
            "Collège François-Xavier Vogt",
            "Yaoundé",
            "Fondé en 1947 par les Frères des Écoles Chrétiennes dans le quartier de Mvolyé, le Collège Vogt est " +
            "l'un des fleurons de l'enseignement catholique camerounais. Géré depuis 1993 par la Congrégation des " +
            "Frères de Saint-Jean, il accueille plus de 3 000 élèves dans un cadre verdoyant et spirituel.",
            "https://images.unsplash.com/photo-1562774053-701939374585?w=800&q=80",
            11.5157, 3.8712
        );
        addClassrooms(vogt, List.of(
            new String[]{"6ème",   suppliesFrancophone("sixieme")},
            new String[]{"5ème",   suppliesFrancophone("cinquieme")},
            new String[]{"4ème",   suppliesFrancophone("quatrieme")},
            new String[]{"3ème",   suppliesFrancophone("troisieme")},
            new String[]{"2nde",   suppliesFrancophone("seconde")},
            new String[]{"1ère A", suppliesFrancophone("premiere")}
        ));

        School bilingue = addSchool(
            "Lycée Bilingue de Yaoundé",
            "Yaoundé",
            "Établissement de référence de l'enseignement bilingue au Cameroun, le Lycée Bilingue de Yaoundé " +
            "forme depuis des décennies les élites de la nation en français et en anglais. Situé au cœur du " +
            "Centre Administratif de Yaoundé, il allie rigueur académique et ouverture interculturelle.",
            "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=800&q=80",
            11.5213, 3.8667
        );
        addClassrooms(bilingue, List.of(
            new String[]{"Form 1",      suppliesAnglo("form1")},
            new String[]{"Form 2",      suppliesAnglo("form2")},
            new String[]{"Form 3",      suppliesAnglo("form3")},
            new String[]{"Form 5",      suppliesAnglo("form5")},
            new String[]{"Lower Sixth", suppliesAnglo("lowerSixth")},
            new String[]{"Upper Sixth", suppliesAnglo("upperSixth")}
        ));

        School retraite = addSchool(
            "Collège La Retraite",
            "Yaoundé",
            "Institution catholique gérée par les Frères de l'Instruction Chrétienne, le Collège La Retraite " +
            "est situé à Biyem-Assi, Yaoundé. Depuis sa fondation, il incarne les valeurs de l'éducation " +
            "intégrale : excellence académique, discipline et développement humain.",
            "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&q=80",
            11.4989, 3.8367
        );
        addClassrooms(retraite, List.of(
            new String[]{"6ème",  suppliesFrancophone("sixieme")},
            new String[]{"5ème",  suppliesFrancophone("cinquieme")},
            new String[]{"4ème",  suppliesFrancophone("quatrieme")},
            new String[]{"3ème",  suppliesFrancophone("troisieme")},
            new String[]{"2nde",  suppliesFrancophone("seconde")}
        ));

        School siantou = addSchool(
            "Institution Siantou Supérieur",
            "Yaoundé",
            "L'Institution Siantou est un groupe scolaire privé laïc de référence à Yaoundé, quartier Bastos. " +
            "Couvrant du secondaire au supérieur, il propose des filières classiques et professionnelles avec " +
            "un encadrement pédagogique de haute qualité et des infrastructures modernes.",
            "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&q=80",
            11.5167, 3.8856
        );
        addClassrooms(siantou, List.of(
            new String[]{"6ème",  suppliesFrancophone("sixieme")},
            new String[]{"3ème",  suppliesFrancophone("troisieme")},
            new String[]{"2nde",  suppliesFrancophone("seconde")},
            new String[]{"Tle D", suppliesFrancophone("terminale")}
        ));

        /* ── DOUALA ── */

        School libermann = addSchool(
            "Collège Libermann",
            "Douala",
            "Fondé en 1952 par les Pères Spiritains et confié aux Pères Jésuites depuis 1957, le Collège " +
            "Libermann est l'un des établissements les plus réputés du Cameroun. Situé à Akwa, Douala, " +
            "il forme depuis plus de 70 ans les cadres de la nation avec une pédagogie jésuite exigeante.",
            "https://images.unsplash.com/photo-1568792923760-d70635a89fdc?w=800&q=80",
            9.7040, 4.0567
        );
        addClassrooms(libermann, List.of(
            new String[]{"6ème A",  suppliesFrancophone("sixieme")},
            new String[]{"6ème B",  suppliesFrancophone("sixieme")},
            new String[]{"5ème",    suppliesFrancophone("cinquieme")},
            new String[]{"4ème",    suppliesFrancophone("quatrieme")},
            new String[]{"3ème",    suppliesFrancophone("troisieme")},
            new String[]{"2nde",    suppliesFrancophone("seconde")},
            new String[]{"1ère C",  suppliesFrancophone("premiere")},
            new String[]{"Tle C",   suppliesFrancophone("terminale")}
        ));

        School saker = addSchool(
            "Collège Alfred Saker",
            "Douala",
            "Le Collège Alfred Saker est un établissement protestant historique fondé par des missionnaires " +
            "baptistes anglais, situé à Bonabéri, Douala. Il dispense un enseignement bilingue de qualité " +
            "et est reconnu pour ses valeurs d'intégrité, de travail et de foi.",
            "https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800&q=80",
            9.6870, 4.0724
        );
        addClassrooms(saker, List.of(
            new String[]{"Form 1", suppliesAnglo("form1")},
            new String[]{"Form 2", suppliesAnglo("form2")},
            new String[]{"Form 3", suppliesAnglo("form3")},
            new String[]{"Form 4", suppliesAnglo("form3")},
            new String[]{"Form 5", suppliesAnglo("form5")}
        ));

        School sacredHeart = addSchool(
            "Sacred Heart College",
            "Douala",
            "Situé sur l'Avenue de l'Indépendance à New Bell, Douala, Sacred Heart College est une école " +
            "catholique bilingue de renom. Géré par une congrégation religieuse, il accueille des milliers " +
            "d'élèves dans un cadre structuré favorisant la discipline et l'excellence académique.",
            "https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=800&q=80",
            9.7348, 4.0593
        );
        addClassrooms(sacredHeart, List.of(
            new String[]{"6ème",    suppliesFrancophone("sixieme")},
            new String[]{"Form 1",  suppliesAnglo("form1")},
            new String[]{"4ème",    suppliesFrancophone("quatrieme")},
            new String[]{"Form 3",  suppliesAnglo("form3")},
            new String[]{"3ème",    suppliesFrancophone("troisieme")},
            new String[]{"Form 5",  suppliesAnglo("form5")}
        ));

        School enko = addSchool(
            "Enko Bonanjo International School",
            "Douala",
            "Enko Education est un réseau d'écoles africaines proposant le programme du Baccalauréat " +
            "International (IB). L'école de Bonanjo, Douala, offre un environnement d'apprentissage " +
            "multiculturel et moderne, préparant les élèves aux meilleures universités du monde.",
            "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800&q=80",
            9.7095, 4.0489
        );
        addClassrooms(enko, List.of(
            new String[]{"Grade 7",       suppliesAnglo("form1")},
            new String[]{"Grade 8",       suppliesAnglo("form2")},
            new String[]{"Grade 9",       suppliesAnglo("form3")},
            new String[]{"Grade 10 (IB)", suppliesAnglo("form5")},
            new String[]{"Grade 11 (IB)", suppliesAnglo("upperSixth")},
            new String[]{"Grade 12 (IB)", suppliesAnglo("upperSixth")}
        ));

        /* ── BAFOUSSAM ── */

        School cbs = addSchool(
            "Collège de la Retraite de Bafoussam",
            "Bafoussam",
            "Établissement catholique de référence dans la région de l'Ouest, situé au cœur de Bafoussam. " +
            "Il forme depuis plusieurs décennies des élèves rigoureux et ouverts, dans la tradition des Frères " +
            "de l'Instruction Chrétienne, avec un accent particulier sur les sciences et les humanités.",
            "https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800&q=80",
            10.4162, 5.4737
        );
        addClassrooms(cbs, List.of(
            new String[]{"6ème",  suppliesFrancophone("sixieme")},
            new String[]{"5ème",  suppliesFrancophone("cinquieme")},
            new String[]{"4ème",  suppliesFrancophone("quatrieme")},
            new String[]{"3ème",  suppliesFrancophone("troisieme")},
            new String[]{"2nde",  suppliesFrancophone("seconde")},
            new String[]{"Tle C", suppliesFrancophone("terminale")}
        ));

        School gbhs = addSchool(
            "Government Bilingual High School Bafoussam",
            "Bafoussam",
            "Principal établissement public bilingue de la région de l'Ouest, le GBHS Bafoussam accueille " +
            "des élèves des deux sous-systèmes éducatifs camerounais. Il est réputé pour ses performances " +
            "au BEPC, au GCE et au BAC, et dispose d'un vaste campus avec des laboratoires modernes.",
            "https://images.unsplash.com/photo-1568792923760-d70635a89fdc?w=800&q=80",
            10.4201, 5.4800
        );
        addClassrooms(gbhs, List.of(
            new String[]{"Form 1",  suppliesAnglo("form1")},
            new String[]{"Form 2",  suppliesAnglo("form2")},
            new String[]{"Form 3",  suppliesAnglo("form3")},
            new String[]{"Form 5",  suppliesAnglo("form5")},
            new String[]{"6ème",    suppliesFrancophone("sixieme")},
            new String[]{"3ème",    suppliesFrancophone("troisieme")},
            new String[]{"Tle D",   suppliesFrancophone("terminale")}
        ));

        /* ── GAROUA ── */

        School lgl2 = addSchool(
            "Lycée de Garoua",
            "Garoua",
            "Premier lycée public de la capitale régionale du Nord, le Lycée de Garoua joue un rôle central " +
            "dans l'accès à l'éducation secondaire dans la région. Il accueille des milliers d'élèves de " +
            "toutes les communautés du Grand Nord et constitue un pilier de l'éducation dans le Septentrion.",
            "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&q=80",
            13.3951, 9.3015
        );
        addClassrooms(lgl2, List.of(
            new String[]{"6ème A",  suppliesFrancophone("sixieme")},
            new String[]{"6ème B",  suppliesFrancophone("sixieme")},
            new String[]{"5ème",    suppliesFrancophone("cinquieme")},
            new String[]{"4ème",    suppliesFrancophone("quatrieme")},
            new String[]{"3ème",    suppliesFrancophone("troisieme")},
            new String[]{"Tle C",   suppliesFrancophone("terminale")}
        ));

        /* ── BUEAannée ── */

        School buea = addSchool(
            "Government High School Buea",
            "Buea",
            "Situé au pied du Mont Cameroun dans la région du Sud-Ouest, Government High School Buea est " +
            "l'un des établissements secondaires les plus anciens et les plus respectés du système anglophone. " +
            "Il est connu pour ses excellents résultats au GCE O/L et A/L et ses nombreux anciens élèves devenus cadres.",
            "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=800&q=80",
            9.2310, 4.1537
        );
        addClassrooms(buea, List.of(
            new String[]{"Form 1",       suppliesAnglo("form1")},
            new String[]{"Form 2",       suppliesAnglo("form2")},
            new String[]{"Form 3",       suppliesAnglo("form3")},
            new String[]{"Form 4",       suppliesAnglo("form3")},
            new String[]{"Form 5",       suppliesAnglo("form5")},
            new String[]{"Lower Sixth",  suppliesAnglo("lowerSixth")},
            new String[]{"Upper Sixth",  suppliesAnglo("upperSixth")}
        ));

        System.out.println("✅ DataSeeder : " + schoolRepo.count() + " établissements camerounais chargés avec succès !");
    }

    /* ─── Helpers ─── */

    private Point point(double lon, double lat) {
        return gf.createPoint(new Coordinate(lon, lat));
    }

    private School addSchool(String name, String city, String bio, String imageUrl, double lon, double lat) {
        School s = new School();
        s.setName(name);
        s.setCity(city);
        s.setBiography(bio);
        s.setImageUrl(imageUrl);
        s.setLocation(point(lon, lat));
        return schoolRepo.save(s);
    }

    private void addClassrooms(School school, List<String[]> classes) {
        for (String[] entry : classes) {
            String className = entry[0];
            String[] supplyDefs = entry[1].split("\\|");
            Classroom classroom = new Classroom();
            classroom.setName(className);
            classroom.setSchool(school);
            classroom = classroomRepo.save(classroom);
            for (String def : supplyDefs) {
                String[] parts = def.split(":");
                if (parts.length == 2) {
                    Supply supply = new Supply();
                    supply.setName(parts[0].trim());
                    supply.setPrice(new BigDecimal(parts[1].trim()));
                    supply.setClassroom(classroom);
                    supplyRepo.save(supply);
                }
            }
        }
    }

    /* Fournitures système francophone */
    private String suppliesFrancophone(String level) {
        String base = "Cahier 200 pages grands carreaux:500|" +
                      "Cahier 100 pages petits carreaux:300|" +
                      "Stylos bille bleu (lot de 5):500|" +
                      "Crayon HB (lot de 5):400|" +
                      "Règle graduée 30cm:300|" +
                      "Gomme blanche:150|" +
                      "Taille-crayon:100|" +
                      "Compas scolaire:800|" +
                      "Rapporteur 360°:400|" +
                      "Équerre 30/60°:350|" +
                      "Sac à dos scolaire:5000|" +
                      "Dictionnaire Larousse poche:3500";
        return switch (level) {
            case "sixieme", "cinquieme" -> base;
            case "quatrieme", "troisieme" -> base + "|Atlas de géographie:2500|Cahier de dessin A4:600";
            case "seconde" -> base + "|Calculatrice scientifique Casio:8000|Manuel de Mathématiques:3000";
            case "premiere" -> base + "|Calculatrice scientifique Casio:8000|Manuel de Physique-Chimie:2800|Recueil littéraire:2500";
            case "terminale" -> base + "|Calculatrice scientifique Casio fx-991:9000|Manuel de Mathématiques Tle:3500|Manuel de Physique Tle:3200|Annales BAC:4000|Blouse de laboratoire:2500";
            default -> base;
        };
    }

    /* Fournitures système anglophone */
    private String suppliesAnglo(String level) {
        String base = "Exercise book 200 pages:500|" +
                      "Exercise book 100 pages:300|" +
                      "Biro pens blue (5 pack):500|" +
                      "Pencils HB (5 pack):400|" +
                      "30cm Ruler:300|" +
                      "Eraser:150|" +
                      "Pencil sharpener:100|" +
                      "Compass set:800|" +
                      "Protractor:400|" +
                      "School bag:5000|" +
                      "English Dictionary:3500";
        return switch (level) {
            case "form1", "form2" -> base;
            case "form3" -> base + "|Geography Atlas:2500|Drawing book A4:600";
            case "form5" -> base + "|Scientific Calculator Casio:8000|Mathematics Textbook:3000|Biology Textbook:2800";
            case "lowerSixth" -> base + "|Scientific Calculator Casio fx-991:9000|Advanced Mathematics:4000|Physics Textbook:3200";
            case "upperSixth" -> base + "|Scientific Calculator Casio fx-991:9000|A-Level Past Papers:4500|Advanced Physics:3500|Advanced Chemistry:3500|Lab Coat:2500";
            default -> base;
        };
    }
}
