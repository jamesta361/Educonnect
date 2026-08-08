package com.educconnect.school_service.seeder;

import com.educconnect.school_service.entities.Accessory;
import com.educconnect.school_service.entities.Classroom;
import com.educconnect.school_service.entities.School;
import com.educconnect.school_service.entities.Supply;
import com.educconnect.school_service.repositories.AccessoryRepository;
import com.educconnect.school_service.repositories.ClassroomRepository;
import com.educconnect.school_service.repositories.EnrollmentRepository;
import com.educconnect.school_service.repositories.OrderRepository;
import com.educconnect.school_service.repositories.SchoolRepository;
import com.educconnect.school_service.repositories.SupplyRepository;
import com.educconnect.school_service.repositories.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.locationtech.jts.geom.Coordinate;
import org.locationtech.jts.geom.GeometryFactory;
import org.locationtech.jts.geom.Point;
import org.locationtech.jts.geom.PrecisionModel;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Component
public class DataSeeder implements ApplicationRunner {

    private final SchoolRepository      schoolRepo;
    private final ClassroomRepository   classroomRepo;
    private final SupplyRepository      supplyRepo;
    private final AccessoryRepository   accessoryRepo;
    private final EnrollmentRepository  enrollmentRepo;
    private final OrderRepository       orderRepo;
    private final UserRepository        userRepo;
    private final PasswordEncoder       passwordEncoder;
    private final GeometryFactory gf = new GeometryFactory(new PrecisionModel(), 4326);

    public DataSeeder(SchoolRepository schoolRepo, ClassroomRepository classroomRepo,
                      SupplyRepository supplyRepo, AccessoryRepository accessoryRepo,
                      EnrollmentRepository enrollmentRepo,
                      OrderRepository orderRepo, UserRepository userRepo,
                      PasswordEncoder passwordEncoder) {
        this.schoolRepo      = schoolRepo;
        this.classroomRepo   = classroomRepo;
        this.supplyRepo      = supplyRepo;
        this.accessoryRepo   = accessoryRepo;
        this.enrollmentRepo  = enrollmentRepo;
        this.orderRepo       = orderRepo;
        this.userRepo        = userRepo;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {

        // ── Création du compte administrateur par défaut ──
        // Modifiez l'email et le mot de passe ici avant de démarrer
        final String ADMIN_EMAIL = "admin@educconnect.cm";
        final String ADMIN_PASS  = "Admin@2025!";

        if (userRepo.findByEmailIgnoreCase(ADMIN_EMAIL) == null) {
            com.educconnect.school_service.entities.User admin =
                new com.educconnect.school_service.entities.User();
            admin.setNom("Administrateur EducConnect");
            admin.setEmail(ADMIN_EMAIL);
            admin.setTelephone("+237600000000");
            admin.setPassword(passwordEncoder.encode(ADMIN_PASS));
            admin.setRole("ADMIN");
            userRepo.save(admin);
            System.out.println("👤 Compte admin créé : " + ADMIN_EMAIL);
        }

        // Déjà complètement rempli → rien à faire
        if (schoolRepo.count() >= 60) return;

        // Nettoyage dans le bon ordre (contraintes FK)
        enrollmentRepo.deleteAll();
        orderRepo.deleteAll();
        supplyRepo.deleteAll();
        classroomRepo.deleteAll();
        schoolRepo.deleteAll();

        System.out.println("🌍 Début du seedage — 10 régions du Cameroun…");

        /* ═══════════════════════════════════════════════════════════
         *  RÉGION CENTRE — YAOUNDÉ
         * ═══════════════════════════════════════════════════════════ */

        School lgl = addSchool("Lycée Général Leclerc", "Yaoundé",
            "Fondé en 1952, le Lycée Général Leclerc est l'établissement public le plus prestigieux du " +
            "Cameroun. Il s'étend sur 35 ha à Ngoa Ekélé (Yaoundé III) et accueille plus de 9 000 élèves " +
            "du premier et second cycle. Ses résultats exceptionnels au Baccalauréat en font une référence nationale.",
            "https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=800&q=80", 11.5021, 3.8520);
        addClassrooms(lgl, List.of(
            cr("6ème A",   fr("sixieme")),    cr("6ème B",  fr("sixieme")),
            cr("5ème A",   fr("cinquieme")),  cr("4ème",    fr("quatrieme")),
            cr("3ème A",   fr("troisieme")),  cr("2nde C",  fr("seconde")),
            cr("1ère C",   fr("premiere")),   cr("Tle C",   fr("terminale")),
            cr("Tle A4",   fr("terminale"))
        ));

        School classique = addSchool("Lycée Classique de Yaoundé", "Yaoundé",
            "Situé au centre administratif de Yaoundé, le Lycée Classique est l'un des établissements " +
            "d'État les plus anciens de la capitale. Spécialisé dans les filières littéraires et scientifiques, " +
            "il compte parmi ses anciens élèves de nombreuses personnalités politiques et académiques du Cameroun.",
            "https://images.unsplash.com/photo-1562774053-701939374585?w=800&q=80", 11.5250, 3.8633);
        addClassrooms(classique, List.of(
            cr("6ème",  fr("sixieme")),   cr("5ème",  fr("cinquieme")),
            cr("4ème",  fr("quatrieme")), cr("3ème",  fr("troisieme")),
            cr("2nde A",fr("seconde")),   cr("1ère A",fr("premiere")),
            cr("Tle A",  fr("terminale"))
        ));

        School vogt = addSchool("Collège François-Xavier Vogt", "Yaoundé",
            "Fondé en 1947 par les Frères des Écoles Chrétiennes à Mvolyé, confié aux Frères de Saint-Jean " +
            "depuis 1993. Le Collège Vogt est un fleuron de l'enseignement catholique camerounais avec plus " +
            "de 3 000 élèves, reconnu pour sa rigueur académique et ses valeurs chrétiennes.",
            "https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800&q=80", 11.5157, 3.8712);
        addClassrooms(vogt, List.of(
            cr("6ème",   fr("sixieme")),   cr("5ème",  fr("cinquieme")),
            cr("4ème",   fr("quatrieme")), cr("3ème",  fr("troisieme")),
            cr("2nde",   fr("seconde")),   cr("1ère A",fr("premiere")),
            cr("Tle C",  fr("terminale"))
        ));

        School lby = addSchool("Lycée Bilingue de Yaoundé", "Yaoundé",
            "Établissement de référence de l'enseignement bilingue au Cameroun, le LBY forme depuis " +
            "des décennies les élites de la nation en français et en anglais. Situé au cœur du Centre " +
            "Administratif, il allie rigueur académique et ouverture interculturelle avec deux sous-systèmes.",
            "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=800&q=80", 11.5213, 3.8667);
        addClassrooms(lby, List.of(
            cr("Form 1",      en("form1")),     cr("Form 2",  en("form2")),
            cr("Form 3",      en("form3")),     cr("Form 5",  en("form5")),
            cr("Lower Sixth", en("lowerSixth")),cr("Upper Sixth", en("upperSixth")),
            cr("6ème",        fr("sixieme")),   cr("3ème",   fr("troisieme")),
            cr("Tle C",       fr("terminale"))
        ));

        School retraite = addSchool("Collège La Retraite", "Yaoundé",
            "Institution catholique gérée par les Frères de l'Instruction Chrétienne, à Biyem-Assi. " +
            "Depuis sa fondation, il incarne les valeurs de l'éducation intégrale : excellence académique, " +
            "discipline et développement humain dans un cadre verdoyant et serein.",
            "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&q=80", 11.4989, 3.8367);
        addClassrooms(retraite, List.of(
            cr("6ème",  fr("sixieme")),   cr("5ème",  fr("cinquieme")),
            cr("4ème",  fr("quatrieme")), cr("3ème",  fr("troisieme")),
            cr("2nde",  fr("seconde")),   cr("1ère B",fr("premiere"))
        ));

        School siantou = addSchool("Institution Siantou Supérieur", "Yaoundé",
            "Groupe scolaire privé laïc de référence à Yaoundé Bastos, couvrant du secondaire au supérieur. " +
            "L'institution Siantou propose des filières classiques et professionnelles avec un encadrement " +
            "pédagogique de haute qualité, des infrastructures modernes et un corps enseignant qualifié.",
            "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&q=80", 11.5167, 3.8856);
        addClassrooms(siantou, List.of(
            cr("6ème",   fr("sixieme")),  cr("3ème",  fr("troisieme")),
            cr("2nde",   fr("seconde")),  cr("1ère D",fr("premiere")),
            cr("Tle D",  fr("terminale"))
        ));

        School gbhsYde = addSchool("Government Bilingual High School Yaoundé", "Yaoundé",
            "Établissement public bilingue de référence dans la capitale, le GBHS Yaoundé accueille des " +
            "élèves des deux sous-systèmes éducatifs. Ses performances régulières au BAC, BEPC, GCE O/L " +
            "et A/L en font l'une des écoles publiques les plus compétitives de la région Centre.",
            "https://images.unsplash.com/photo-1568792923760-d70635a89fdc?w=800&q=80", 11.5200, 3.8700);
        addClassrooms(gbhsYde, List.of(
            cr("Form 1",  en("form1")),   cr("Form 3",  en("form3")),
            cr("Form 5",  en("form5")),   cr("Upper Sixth", en("upperSixth")),
            cr("6ème",    fr("sixieme")), cr("3ème",  fr("troisieme")),
            cr("Tle C",   fr("terminale"))
        ));

        School colProtYde = addSchool("Collège Protestant de Yaoundé", "Yaoundé",
            "Fondé par des missionnaires de l'Église Presbytérienne Camerounaise (EPC), le Collège " +
            "Protestant de Yaoundé est un pilier de l'enseignement protestant dans la capitale. " +
            "Il offre une formation solide alliant foi, discipline et excellence dans toutes les matières.",
            "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=800&q=80", 11.5100, 3.8500);
        addClassrooms(colProtYde, List.of(
            cr("6ème",  fr("sixieme")),   cr("5ème",  fr("cinquieme")),
            cr("4ème",  fr("quatrieme")), cr("3ème",  fr("troisieme")),
            cr("2nde",  fr("seconde")),   cr("Tle D", fr("terminale"))
        ));

        School ngoekel = addSchool("Lycée de Ngoa-Ekélé", "Yaoundé",
            "L'un des grands lycées publics de Yaoundé, situé dans l'arrondissement de Yaoundé III. " +
            "Il accueille des milliers d'élèves des quartiers populaires et offre un enseignement " +
            "secondaire général de qualité, avec des filières scientifiques et littéraires réputées.",
            "https://images.unsplash.com/photo-1531492153880-5f37b8b20e34?w=800&q=80", 11.5000, 3.8780);
        addClassrooms(ngoekel, List.of(
            cr("6ème A",fr("sixieme")),   cr("6ème B",fr("sixieme")),
            cr("5ème",  fr("cinquieme")), cr("4ème",  fr("quatrieme")),
            cr("3ème",  fr("troisieme")), cr("2nde C",fr("seconde")),
            cr("Tle C", fr("terminale"))
        ));

        School ltyaounde = addSchool("Lycée Technique de Yaoundé", "Yaoundé",
            "Principal établissement d'enseignement technique public de Yaoundé, le Lycée Technique " +
            "forme des techniciens qualifiés dans des domaines variés : électronique, mécanique, " +
            "informatique, comptabilité et secrétariat. Il délivre le PROBATOIRE et le BAC techniques.",
            "https://images.unsplash.com/photo-1594736797933-d0401ba2fe65?w=800&q=80", 11.5310, 3.8590);
        addClassrooms(ltyaounde, List.of(
            cr("2nde Technique Info",    fr("seconde")),
            cr("1ère Technique Compta",  fr("premiere")),
            cr("Tle F2 (Électronique)",  fr("terminale")),
            cr("Tle G2 (Comptabilité)",  fr("terminale"))
        ));

        // Universités — Yaoundé
        School uyi = addSchool("Université de Yaoundé I", "Yaoundé",
            "Fondée en 1962, l'Université de Yaoundé I (Ngoa-Ekélé) est la première et la plus grande " +
            "université du Cameroun. Elle abrite les facultés des sciences, des arts et lettres, des sciences " +
            "de l'éducation, ainsi que des grandes écoles comme l'ENSP et l'ENS. Elle forme des milliers d'étudiants chaque année.",
            "https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?w=800&q=80", 11.4987, 3.8740);
        addClassrooms(uyi, List.of(
            cr("L1 Sciences Fondamentales",  univ("sciences")),
            cr("L2 Mathématiques",           univ("sciences")),
            cr("L3 Physique-Chimie",         univ("sciences")),
            cr("M1 Chimie Analytique",       univ("sciences")),
            cr("L1 Lettres Modernes",        univ("lettres")),
            cr("L3 Linguistique",            univ("lettres")),
            cr("M1 Littérature africaine",   univ("lettres")),
            cr("L1 Informatique",            univ("informatique"))
        ));

        School uyii = addSchool("Université de Yaoundé II (Soa)", "Yaoundé",
            "Créée en 1993, l'Université de Yaoundé II, campus principal à Soa, est spécialisée dans les " +
            "sciences juridiques, économiques et de gestion, ainsi que les relations internationales. " +
            "Elle abrite l'IRIC (Institut des Relations Internationales du Cameroun), une référence régionale.",
            "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=80", 11.6500, 3.9833);
        addClassrooms(uyii, List.of(
            cr("L1 Droit & Sciences Politiques", univ("droit")),
            cr("L2 Droit Privé",                 univ("droit")),
            cr("L3 Droit des Affaires OHADA",     univ("droit")),
            cr("M1 Droit Public",                 univ("droit")),
            cr("M2 Contentieux International",    univ("droit")),
            cr("L1 Sciences Éco & Gestion",       univ("eco")),
            cr("L2 Comptabilité-Finance",          univ("eco")),
            cr("M1 Économie d'Entreprise",         univ("eco"))
        ));

        School ucac = addSchool("Université Catholique d'Afrique Centrale (UCAC)", "Yaoundé",
            "Fondée en 1991 par les Conférences Épiscopales d'Afrique Centrale, l'UCAC est une université " +
            "privée catholique de référence en Afrique subsaharienne. Elle offre des formations en droit, " +
            "philosophie, théologie, sciences sociales, gestion et communication, avec un engagement fort pour l'éthique.",
            "https://images.unsplash.com/photo-1616400619175-5beda3a17896?w=800&q=80", 11.5450, 3.8420);
        addClassrooms(ucac, List.of(
            cr("L1 Droit Canon & Civil",    univ("droit")),
            cr("L2 Sciences Sociales",      univ("eco")),
            cr("L3 Philosophie",            univ("lettres")),
            cr("M1 Gestion de Projets",     univ("eco")),
            cr("M2 Communication Sociale",  univ("lettres"))
        ));

        School ensp = addSchool("École Nationale Supérieure Polytechnique (ENSP)", "Yaoundé",
            "Grande école d'ingénieurs rattachée à l'Université de Yaoundé I, l'ENSP forme les ingénieurs " +
            "des travaux publics, du génie civil, électrique, mécanique et informatique du Cameroun. " +
            "Fondée en 1971, elle constitue le vivier des cadres techniques supérieurs de la nation.",
            "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800&q=80", 11.4940, 3.8780);
        addClassrooms(ensp, List.of(
            cr("Cycle Préparatoire 1ère année",  univ("ingenierie")),
            cr("Cycle Préparatoire 2ème année",  univ("ingenierie")),
            cr("Cycle Ingénieur 1A — Génie Civil",       univ("ingenierie")),
            cr("Cycle Ingénieur 2A — Génie Électrique",  univ("ingenierie")),
            cr("Cycle Ingénieur 3A — Informatique",      univ("informatique"))
        ));

        School enam = addSchool("École Nationale d'Administration et de Magistrature (ENAM)", "Yaoundé",
            "Grande école de la fonction publique camerounaise fondée en 1959, l'ENAM forme les hauts " +
            "fonctionnaires, magistrats, diplomates et administrateurs de l'État. Reconnue dans tout " +
            "l'espace CEMAC pour la qualité de ses formations en administration publique et droit public.",
            "https://images.unsplash.com/photo-1562774053-701939374585?w=800&q=80", 11.5180, 3.8810);
        addClassrooms(enam, List.of(
            cr("Division Administration Générale",     univ("droit")),
            cr("Division Diplomatie & RI",             univ("droit")),
            cr("Division Magistrature",                univ("droit")),
            cr("Division Greffes & Parquets",          univ("droit"))
        ));

        /* ═══════════════════════════════════════════════════════════
         *  RÉGION LITTORAL — DOUALA
         * ═══════════════════════════════════════════════════════════ */

        School libermann = addSchool("Collège Libermann", "Douala",
            "Fondé en 1952 par les Pères Spiritains et confié aux Jésuites depuis 1957, le Collège " +
            "Libermann est l'un des établissements les plus réputés du Cameroun. Situé à Akwa, Douala, " +
            "il forme depuis plus de 70 ans les cadres de la nation avec une pédagogie jésuite exigeante.",
            "https://images.unsplash.com/photo-1568792923760-d70635a89fdc?w=800&q=80", 9.7040, 4.0567);
        addClassrooms(libermann, List.of(
            cr("6ème A", fr("sixieme")),  cr("6ème B",fr("sixieme")),
            cr("5ème",   fr("cinquieme")),cr("4ème",  fr("quatrieme")),
            cr("3ème",   fr("troisieme")),cr("2nde",  fr("seconde")),
            cr("1ère C", fr("premiere")), cr("Tle C", fr("terminale"))
        ));

        School saker = addSchool("Collège Alfred Saker", "Douala",
            "Établissement protestant historique fondé par des missionnaires baptistes anglais, situé à " +
            "Bonabéri. Le Collège Alfred Saker dispense un enseignement bilingue de qualité et est reconnu " +
            "pour ses valeurs d'intégrité, de travail et de foi dans les deux sous-systèmes éducatifs.",
            "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&q=80", 9.6870, 4.0724);
        addClassrooms(saker, List.of(
            cr("Form 1", en("form1")), cr("Form 2", en("form2")),
            cr("Form 3", en("form3")), cr("Form 4", en("form3")),
            cr("Form 5", en("form5")), cr("Lower Sixth", en("lowerSixth"))
        ));

        School sacredHeartDla = addSchool("Sacred Heart College Douala", "Douala",
            "Situé à New Bell, Sacred Heart College est une école catholique bilingue de renom. " +
            "Géré par une congrégation religieuse, il accueille des milliers d'élèves dans un cadre " +
            "structuré favorisant la discipline, la foi chrétienne et l'excellence académique bilingue.",
            "https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=800&q=80", 9.7348, 4.0593);
        addClassrooms(sacredHeartDla, List.of(
            cr("6ème",   fr("sixieme")), cr("Form 1", en("form1")),
            cr("4ème",   fr("quatrieme")),cr("Form 3", en("form3")),
            cr("3ème",   fr("troisieme")),cr("Form 5", en("form5"))
        ));

        School enko = addSchool("Enko Bonanjo International School", "Douala",
            "Enko Education est un réseau panafricain proposant le programme du Baccalauréat International " +
            "(IB). L'école de Bonanjo offre un environnement d'apprentissage multiculturel et moderne, " +
            "préparant les élèves aux meilleures universités du monde avec un programme entièrement en anglais.",
            "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800&q=80", 9.7095, 4.0489);
        addClassrooms(enko, List.of(
            cr("Grade 7",       en("form1")),     cr("Grade 8",   en("form2")),
            cr("Grade 9",       en("form3")),     cr("Grade 10 (IB MYP)", en("form5")),
            cr("Grade 11 (IB DP1)", en("lowerSixth")), cr("Grade 12 (IB DP2)", en("upperSixth"))
        ));

        School lyceeBell = addSchool("Lycée de Bell", "Douala",
            "Lycée public de référence situé dans le quartier Bell, l'un des plus anciens de Douala. " +
            "Il accueille des milliers d'élèves du premier et second cycle dans des filières scientifiques, " +
            "littéraires et techniques, contribuant depuis des décennies à l'éducation populaire du Littoral.",
            "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=800&q=80", 9.7100, 4.0450);
        addClassrooms(lyceeBell, List.of(
            cr("6ème A", fr("sixieme")),  cr("6ème B",fr("sixieme")),
            cr("5ème",   fr("cinquieme")),cr("4ème",  fr("quatrieme")),
            cr("3ème",   fr("troisieme")),cr("Tle C", fr("terminale"))
        ));

        School lbDeido = addSchool("Lycée Bilingue de Deido", "Douala",
            "Établissement public bilingue situé dans le quartier Deido de Douala, le Lycée Bilingue de " +
            "Deido offre des formations dans les deux sous-systèmes éducatifs camerounais. Il est reconnu " +
            "pour l'insertion de ses diplômés dans les grandes universités et écoles du pays.",
            "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&q=80", 9.7200, 4.0560);
        addClassrooms(lbDeido, List.of(
            cr("Form 1",  en("form1")),  cr("Form 3", en("form3")),
            cr("Form 5",  en("form5")),  cr("6ème",   fr("sixieme")),
            cr("3ème",    fr("troisieme")),cr("Tle D",  fr("terminale"))
        ));

        School colProtDla = addSchool("Collège Protestant de Douala", "Douala",
            "Fondé par l'Église Évangélique du Cameroun (EEC), le Collège Protestant de Douala est un " +
            "établissement de référence dans la ville économique du pays. Il forme des élèves dans un " +
            "cadre alliant foi protestante, discipline rigoureuse et excellence académique depuis des décennies.",
            "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=800&q=80", 9.7280, 4.0620);
        addClassrooms(colProtDla, List.of(
            cr("6ème",  fr("sixieme")),  cr("5ème", fr("cinquieme")),
            cr("3ème",  fr("troisieme")),cr("2nde", fr("seconde")),
            cr("Tle C", fr("terminale"))
        ));

        // Universités — Douala
        School udla = addSchool("Université de Douala", "Douala",
            "Créée en 1977 comme campus annexe de l'Université de Yaoundé, l'Université de Douala est " +
            "devenue autonome en 1993. Avec ses nombreuses facultés (droit, sciences, lettres, économie, " +
            "médecine et pharmacie, IUT), elle est la grande université de la capitale économique du Cameroun.",
            "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=80", 9.7420, 4.0600);
        addClassrooms(udla, List.of(
            cr("L1 Sciences Économiques",   univ("eco")),
            cr("L2 Gestion des Entreprises",univ("eco")),
            cr("L3 Finance & Banque",       univ("eco")),
            cr("M1 Marketing International",univ("eco")),
            cr("L1 Droit Privé",            univ("droit")),
            cr("L3 Droit des Affaires",     univ("droit")),
            cr("L1 Informatique",           univ("informatique")),
            cr("L3 Génie Logiciel",         univ("informatique"))
        ));

        School iuc = addSchool("Institut Universitaire de la Côte (IUC)", "Douala",
            "L'IUC est l'une des grandes institutions d'enseignement supérieur privées du Cameroun, fondée " +
            "à Douala. Reconnu pour ses formations professionnalisantes en management, informatique, génie " +
            "civil et télécommunications, il accueille des étudiants de tout le bassin du Lac Tchad.",
            "https://images.unsplash.com/photo-1594736797933-d0401ba2fe65?w=800&q=80", 9.7300, 4.0510);
        addClassrooms(iuc, List.of(
            cr("BTS Informatique Industrielle",   univ("informatique")),
            cr("BTS Génie Civil",                 univ("ingenierie")),
            cr("L1 Management des Entreprises",   univ("eco")),
            cr("L3 Télécommunications",           univ("informatique")),
            cr("M1 Administration des Réseaux",   univ("informatique"))
        ));

        /* ═══════════════════════════════════════════════════════════
         *  RÉGION OUEST — BAFOUSSAM
         * ═══════════════════════════════════════════════════════════ */

        School retraiteBaf = addSchool("Collège de la Retraite de Bafoussam", "Bafoussam",
            "Établissement catholique de référence dans la région de l'Ouest, au cœur de Bafoussam. " +
            "Il forme depuis plusieurs décennies des élèves rigoureux dans la tradition des Frères de " +
            "l'Instruction Chrétienne, avec un accent sur les sciences, les humanités et les valeurs chrétiennes.",
            "https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800&q=80", 10.4162, 5.4737);
        addClassrooms(retraiteBaf, List.of(
            cr("6ème",  fr("sixieme")),   cr("5ème",  fr("cinquieme")),
            cr("4ème",  fr("quatrieme")), cr("3ème",  fr("troisieme")),
            cr("2nde",  fr("seconde")),   cr("Tle C", fr("terminale"))
        ));

        School gbhsBaf = addSchool("Government Bilingual High School Bafoussam", "Bafoussam",
            "Principal établissement public bilingue de la région de l'Ouest, le GBHS Bafoussam accueille " +
            "des élèves des deux sous-systèmes éducatifs. Réputé pour ses performances au BEPC, GCE O/L, " +
            "BAC et GCE A/L, il dispose d'un vaste campus avec des laboratoires modernes.",
            "https://images.unsplash.com/photo-1568792923760-d70635a89fdc?w=800&q=80", 10.4201, 5.4800);
        addClassrooms(gbhsBaf, List.of(
            cr("Form 1", en("form1")), cr("Form 3", en("form3")),
            cr("Form 5", en("form5")), cr("Upper Sixth", en("upperSixth")),
            cr("6ème",   fr("sixieme")),cr("3ème", fr("troisieme")),
            cr("Tle D",  fr("terminale"))
        ));

        School lclBaf = addSchool("Lycée Classique de Bafoussam", "Bafoussam",
            "Lycée public de référence dans la métropole de l'Ouest camerounais, le Lycée Classique de " +
            "Bafoussam offre un enseignement secondaire général de qualité. Il est particulièrement " +
            "reconnu pour ses excellents taux de réussite au BEPC et au Baccalauréat général.",
            "https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=800&q=80", 10.4140, 5.4720);
        addClassrooms(lclBaf, List.of(
            cr("6ème A", fr("sixieme")),  cr("5ème", fr("cinquieme")),
            cr("4ème",   fr("quatrieme")),cr("3ème", fr("troisieme")),
            cr("2nde C", fr("seconde")),  cr("Tle C",fr("terminale"))
        ));

        School pssBaf = addSchool("Presbyterian Secondary School Bafoussam", "Bafoussam",
            "Fondé par l'Église Presbytérienne Camerounaise (EPC), le PSS Bafoussam est un pilier de " +
            "l'enseignement protestant dans la région de l'Ouest. Il offre des formations solides dans " +
            "les deux sous-systèmes avec un fort accent sur les valeurs morales, la discipline et le travail.",
            "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&q=80", 10.4250, 5.4760);
        addClassrooms(pssBaf, List.of(
            cr("Form 1", en("form1")), cr("Form 3", en("form3")),
            cr("Form 5", en("form5")), cr("Lower Sixth", en("lowerSixth"))
        ));

        School cpcBali = addSchool("Cameroon Protestant College Bali", "Bafoussam",
            "Le Cameroon Protestant College (CPC) de Bali est l'un des établissements anglophones les " +
            "plus anciens et les plus respectés du Cameroun, fondé par des missionnaires de Bâle en 1934. " +
            "Situé dans la chefferie de Bali-Nyonga, il est la fierté de la région Nord-Ouest et de l'Ouest.",
            "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=800&q=80", 10.0028, 5.8926);
        addClassrooms(cpcBali, List.of(
            cr("Form 1", en("form1")), cr("Form 2", en("form2")),
            cr("Form 3", en("form3")), cr("Form 4", en("form3")),
            cr("Form 5", en("form5")), cr("Lower Sixth", en("lowerSixth")),
            cr("Upper Sixth", en("upperSixth"))
        ));

        School udm = addSchool("Université des Montagnes (UdM)", "Bafoussam",
            "Fondée en 2000 par l'Église Fraternelle Luthérienne du Cameroun à Bangangté, l'Université des " +
            "Montagnes est pionnière en formation médicale et biomédicale dans la région de l'Ouest. " +
            "Reconnue pour son programme de médecine humaine, elle attire des étudiants de toute l'Afrique centrale.",
            "https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?w=800&q=80", 10.5230, 5.1419);
        addClassrooms(udm, List.of(
            cr("PCEM1 — Sciences Biomédicales",  univ("medecine")),
            cr("PCEM2 — Anatomie & Physiologie", univ("medecine")),
            cr("DCEM1 — Sémiologie Clinique",    univ("medecine")),
            cr("DCEM2 — Pathologies",            univ("medecine")),
            cr("DCEM3 — Externat",               univ("medecine")),
            cr("L1 Génie Biomédical",            univ("ingenierie"))
        ));

        /* ═══════════════════════════════════════════════════════════
         *  RÉGION NORD-OUEST — BAMENDA  (système ANGLOPHONE)
         * ═══════════════════════════════════════════════════════════ */

        School gbhsBamenda = addSchool("Government Bilingual High School Bamenda", "Bamenda",
            "Principal établissement public bilingue de la capitale régionale du Nord-Ouest, le GBHS Bamenda " +
            "est un symbole de l'éducation publique dans le système anglophone. Ses résultats au GCE O/L et " +
            "A/L et ses nombreux anciens élèves illustres font sa fierté dans toute la région.",
            "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&q=80", 10.1460, 5.9597);
        addClassrooms(gbhsBamenda, List.of(
            cr("Form 1",      en("form1")),  cr("Form 2",  en("form2")),
            cr("Form 3",      en("form3")),  cr("Form 5",  en("form5")),
            cr("Lower Sixth", en("lowerSixth")), cr("Upper Sixth", en("upperSixth")),
            cr("6ème",        fr("sixieme")),cr("3ème", fr("troisieme"))
        ));

        School sacredHeartMankon = addSchool("Sacred Heart College Mankon", "Bamenda",
            "Établissement catholique anglophone de référence situé à Mankon, Bamenda, Sacred Heart College " +
            "est géré par les Pères Oblats de Marie Immaculée. Il est reconnu pour ses performances " +
            "exceptionnelles au GCE et l'encadrement spirituel rigoureux de ses élèves dans un cadre serein.",
            "https://images.unsplash.com/photo-1562774053-701939374585?w=800&q=80", 10.1380, 5.9450);
        addClassrooms(sacredHeartMankon, List.of(
            cr("Form 1", en("form1")), cr("Form 2", en("form2")),
            cr("Form 3", en("form3")), cr("Form 4", en("form3")),
            cr("Form 5", en("form5")), cr("Lower Sixth", en("lowerSixth")),
            cr("Upper Sixth", en("upperSixth"))
        ));

        School ourLadyMankon = addSchool("Our Lady of Lourdes College Mankon", "Bamenda",
            "École catholique féminine de référence à Mankon, Bamenda, gérée par les Sœurs de Notre-Dame " +
            "des Apôtres. Notre-Dame de Lourdes est connue pour ses excellents résultats au GCE O/L et " +
            "A/L et la formation intégrale de jeunes femmes leaders dans la région du Nord-Ouest.",
            "https://images.unsplash.com/photo-1616400619175-5beda3a17896?w=800&q=80", 10.1310, 5.9510);
        addClassrooms(ourLadyMankon, List.of(
            cr("Form 1", en("form1")), cr("Form 3", en("form3")),
            cr("Form 5", en("form5")), cr("Lower Sixth", en("lowerSixth")),
            cr("Upper Sixth", en("upperSixth"))
        ));

        School stAugustineNkwen = addSchool("Saint Augustine's College Nkwen", "Bamenda",
            "Établissement catholique pour garçons situé à Nkwen, Bamenda, Saint Augustine's College est " +
            "dirigé par les Frères de la Congrégation de Saint-Gabriel. Réputé pour la formation " +
            "intellectuelle et morale rigoureuse, il prépare ses élèves aux plus hautes études supérieures.",
            "https://images.unsplash.com/photo-1568792923760-d70635a89fdc?w=800&q=80", 10.1200, 5.9640);
        addClassrooms(stAugustineNkwen, List.of(
            cr("Form 1", en("form1")), cr("Form 2", en("form2")),
            cr("Form 3", en("form3")), cr("Form 5", en("form5")),
            cr("Lower Sixth", en("lowerSixth")), cr("Upper Sixth", en("upperSixth"))
        ));

        School pssBamenda = addSchool("Presbyterian Secondary School Bamenda", "Bamenda",
            "Fondé par l'Église Presbytérienne Camerounaise, le PSS Bamenda est l'un des établissements " +
            "protestants anglophones les plus respectés du Nord-Ouest. Avec une tradition académique solide " +
            "et un engagement fort dans les activités parascolaires, il forme des citoyens équilibrés.",
            "https://images.unsplash.com/photo-1531492153880-5f37b8b20e34?w=800&q=80", 10.1500, 5.9620);
        addClassrooms(pssBamenda, List.of(
            cr("Form 1", en("form1")), cr("Form 3", en("form3")),
            cr("Form 5", en("form5")), cr("Upper Sixth", en("upperSixth"))
        ));

        School uniBamenda = addSchool("University of Bamenda", "Bamenda",
            "Créée en 2010 par décret présidentiel, l'Université de Bamenda est la principale université " +
            "publique de la région du Nord-Ouest. Avec ses facultés de sciences, technologie, agriculture " +
            "et santé, elle répond aux besoins académiques et professionnels de la zone anglophone.",
            "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=80", 10.1600, 5.9700);
        addClassrooms(uniBamenda, List.of(
            cr("100L Computer Science",         univ("informatique")),
            cr("200L Information Technology",   univ("informatique")),
            cr("300L Engineering Sciences",     univ("ingenierie")),
            cr("100L Arts & Social Sciences",   univ("lettres")),
            cr("200L Law & Political Science",  univ("droit")),
            cr("300L Agriculture & Forestry",   univ("sciences"))
        ));

        School catuc = addSchool("Catholic University of Cameroon (CATUC)", "Bamenda",
            "Fondée en 2010 par la Conférence Épiscopale de la Province Ecclésiastique de Bamenda, " +
            "CATUC est une université catholique privée anglophone avec des campus à Bamenda et Nkwen. " +
            "Elle offre des formations en droit, sciences sociales, commerce, informatique et théologie.",
            "https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?w=800&q=80", 10.1540, 5.9620);
        addClassrooms(catuc, List.of(
            cr("100L Business Administration", univ("eco")),
            cr("200L Accounting & Finance",    univ("eco")),
            cr("100L Law & Governance",        univ("droit")),
            cr("200L Social Work",             univ("lettres")),
            cr("100L Information Systems",     univ("informatique"))
        ));

        /* ═══════════════════════════════════════════════════════════
         *  RÉGION SUD-OUEST — BUEA / LIMBE / KUMBA  (ANGLOPHONE)
         * ═══════════════════════════════════════════════════════════ */

        School ghsBuea = addSchool("Government High School Buea", "Buea",
            "Situé au pied du Mont Cameroun, GHS Buea est l'un des établissements secondaires anglophones " +
            "les plus anciens et respectés du Cameroun. Reconnu pour ses résultats au GCE O/L et A/L et " +
            "ses nombreux anciens élèves devenus cadres, il est un symbole de l'excellence dans le Sud-Ouest.",
            "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&q=80", 9.2310, 4.1537);
        addClassrooms(ghsBuea, List.of(
            cr("Form 1",      en("form1")),  cr("Form 2",  en("form2")),
            cr("Form 3",      en("form3")),  cr("Form 4",  en("form3")),
            cr("Form 5",      en("form5")),  cr("Lower Sixth", en("lowerSixth")),
            cr("Upper Sixth", en("upperSixth"))
        ));

        School gbgsMolyko = addSchool("Government Bilingual Grammar School Molyko", "Buea",
            "Établissement public bilingue situé au quartier Molyko à Buea, le GBGS Molyko est l'un des " +
            "rares établissements secondaires à offrir les deux sous-systèmes dans la capitale du Sud-Ouest. " +
            "Il forme des élèves bilingues préparés à intégrer l'université bilingue de Buea.",
            "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=800&q=80", 9.2380, 4.1610);
        addClassrooms(gbgsMolyko, List.of(
            cr("Form 1",  en("form1")),  cr("Form 3", en("form3")),
            cr("Form 5",  en("form5")),  cr("6ème",   fr("sixieme")),
            cr("3ème",    fr("troisieme"))
        ));

        School sakerLimbe = addSchool("Saker Baptist College Limbe", "Buea",
            "Fondé en 1953 par des missionnaires baptistes américains à Limbe (ex-Victoria), le Saker " +
            "Baptist College est l'un des piliers de l'éducation anglophone au Cameroun. École mixte de " +
            "référence, il est reconnu pour sa discipline, ses valeurs chrétiennes et ses excellents résultats.",
            "https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800&q=80", 9.2068, 4.0229);
        addClassrooms(sakerLimbe, List.of(
            cr("Form 1", en("form1")), cr("Form 2", en("form2")),
            cr("Form 3", en("form3")), cr("Form 4", en("form3")),
            cr("Form 5", en("form5")), cr("Lower Sixth", en("lowerSixth")),
            cr("Upper Sixth", en("upperSixth"))
        ));

        School bishopRogan = addSchool("Bishop Rogan College Soppo", "Buea",
            "Établissement catholique pour garçons situé à Soppo, près de Buea, géré par les Pères " +
            "Spitiains (Spiritains). Bishop Rogan College est reconnu pour son excellence académique, " +
            "ses résultats au GCE et sa contribution à la formation des leaders catholiques anglophones.",
            "https://images.unsplash.com/photo-1562774053-701939374585?w=800&q=80", 9.2280, 4.1480);
        addClassrooms(bishopRogan, List.of(
            cr("Form 1", en("form1")), cr("Form 3", en("form3")),
            cr("Form 5", en("form5")), cr("Lower Sixth", en("lowerSixth")),
            cr("Upper Sixth", en("upperSixth"))
        ));

        School universityBuea = addSchool("University of Buea", "Buea",
            "Fondée en 1993 et entièrement anglophone, l'Université de Buea (UB) est la première " +
            "université anglophone d'Afrique subsaharienne. Avec ses huit facultés couvrant sciences, " +
            "technologie, droit, médecine, agriculture et sciences sociales, elle est un phare de la zone anglophone.",
            "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800&q=80", 9.2350, 4.1500);
        addClassrooms(universityBuea, List.of(
            cr("100L Natural Sciences",           univ("sciences")),
            cr("200L Computer Science",           univ("informatique")),
            cr("300L Electrical Engineering",     univ("ingenierie")),
            cr("100L Law & Political Science",    univ("droit")),
            cr("200L Economics & Management",     univ("eco")),
            cr("300L Journalism & Mass Comm.",    univ("lettres")),
            cr("100L Medicine & Biomedical Sci.", univ("medecine")),
            cr("200L Nursing",                    univ("medecine"))
        ));

        School htttcKumba = addSchool("Higher Technical Teachers' Training College (HTTTC) Kumba", "Buea",
            "Situé à Kumba dans la région du Sud-Ouest, l'HTTTC forme des professeurs d'enseignement " +
            "technique et professionnel pour les lycées techniques anglophones du Cameroun. Établissement " +
            "public de grande école, il est rattaché à l'Université de Buea et jouit d'une excellente réputation.",
            "https://images.unsplash.com/photo-1594736797933-d0401ba2fe65?w=800&q=80", 9.4467, 4.6364);
        addClassrooms(htttcKumba, List.of(
            cr("200L Technical Education",       univ("ingenierie")),
            cr("300L Vocational Training",       univ("ingenierie")),
            cr("400L Industrial Technology",     univ("informatique"))
        ));

        /* ═══════════════════════════════════════════════════════════
         *  RÉGION NORD — GAROUA
         * ═══════════════════════════════════════════════════════════ */

        School lyceeGaroua = addSchool("Lycée Classique de Garoua", "Garoua",
            "Premier lycée public de la capitale régionale du Nord, le Lycée Classique de Garoua joue " +
            "un rôle central dans l'accès à l'éducation secondaire dans le Septentrion. Il accueille des " +
            "milliers d'élèves de toutes les communautés du Grand Nord et constitue un pilier de l'éducation.",
            "https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=800&q=80", 13.3951, 9.3015);
        addClassrooms(lyceeGaroua, List.of(
            cr("6ème A",fr("sixieme")),  cr("6ème B",fr("sixieme")),
            cr("5ème",  fr("cinquieme")),cr("4ème",  fr("quatrieme")),
            cr("3ème",  fr("troisieme")),cr("Tle C", fr("terminale"))
        ));

        School lbGaroua = addSchool("Lycée Bilingue de Garoua", "Garoua",
            "Établissement public bilingue de référence dans la région du Nord, le Lycée Bilingue de " +
            "Garoua accueille des élèves des deux sous-systèmes dans la capitale septentrionale. " +
            "Il joue un rôle clé dans la promotion de l'éducation bilingue dans le Grand Nord du Cameroun.",
            "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&q=80", 13.4010, 9.3080);
        addClassrooms(lbGaroua, List.of(
            cr("Form 1", en("form1")), cr("Form 3", en("form3")),
            cr("Form 5", en("form5")), cr("6ème",   fr("sixieme")),
            cr("3ème",   fr("troisieme")), cr("Tle D", fr("terminale"))
        ));

        School gbhsGaroua = addSchool("Government Bilingual High School Garoua", "Garoua",
            "Le GBHS Garoua est l'un des rares établissements bilingues de haute qualité dans le " +
            "Septentrion. Il contribue à l'intégration nationale en formant des élèves bilingues capables " +
            "de s'insérer dans les deux sous-systèmes éducatifs et professionnels du pays.",
            "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&q=80", 13.3920, 9.2960);
        addClassrooms(gbhsGaroua, List.of(
            cr("Form 1", en("form1")), cr("Form 5", en("form5")),
            cr("6ème",   fr("sixieme")), cr("3ème", fr("troisieme"))
        ));

        School issGaroua = addSchool("Institut Supérieur du Sahel (ISS)", "Garoua",
            "Rattaché à l'Université de Maroua, l'Institut Supérieur du Sahel à Garoua est spécialisé " +
            "dans les formations adaptées aux enjeux du Sahel : gestion des ressources naturelles, " +
            "élevage, agropastoralisme et développement rural durable dans le contexte sahélien africain.",
            "https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?w=800&q=80", 13.4060, 9.3100);
        addClassrooms(issGaroua, List.of(
            cr("L1 Agropastoralisme",            univ("sciences")),
            cr("L2 Gestion des Ressources Naturelles", univ("sciences")),
            cr("L3 Développement Rural",         univ("eco")),
            cr("M1 Sécurité Alimentaire",        univ("eco"))
        ));

        /* ═══════════════════════════════════════════════════════════
         *  RÉGION EXTRÊME-NORD — MAROUA
         * ═══════════════════════════════════════════════════════════ */

        School lyceeClaMaroua = addSchool("Lycée Classique de Maroua", "Maroua",
            "Principal lycée public de la capitale de l'Extrême-Nord, le Lycée Classique de Maroua est " +
            "un établissement central dans la scolarisation de la jeunesse du Septentrion. Il offre " +
            "des formations secondaires générales malgré les défis géographiques et climatiques de la région.",
            "https://images.unsplash.com/photo-1562774053-701939374585?w=800&q=80", 14.3174, 10.5918);
        addClassrooms(lyceeClaMaroua, List.of(
            cr("6ème A",fr("sixieme")),  cr("6ème B",fr("sixieme")),
            cr("5ème",  fr("cinquieme")),cr("4ème",  fr("quatrieme")),
            cr("3ème",  fr("troisieme")),cr("Tle C", fr("terminale"))
        ));

        School lyceeBilMaroua = addSchool("Lycée Bilingue de Maroua", "Maroua",
            "Établissement public bilingue de référence dans l'Extrême-Nord, le Lycée Bilingue de Maroua " +
            "propose des formations dans les deux sous-systèmes. Sa mission est de former des jeunes " +
            "bilingues capables d'intégrer la fonction publique et les entreprises nationales et internationales.",
            "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=800&q=80", 14.3130, 10.5890);
        addClassrooms(lyceeBilMaroua, List.of(
            cr("Form 1", en("form1")), cr("Form 3", en("form3")),
            cr("6ème",   fr("sixieme")), cr("3ème", fr("troisieme")),
            cr("Tle D",  fr("terminale"))
        ));

        School ltyMaroua = addSchool("Lycée Technique de Maroua", "Maroua",
            "L'unique lycée technique public de la région de l'Extrême-Nord joue un rôle crucial dans " +
            "la formation professionnelle des jeunes de la région. Il propose des filières en électronique, " +
            "mécanique et gestion pour répondre aux besoins économiques locaux et du bassin du Lac Tchad.",
            "https://images.unsplash.com/photo-1568792923760-d70635a89fdc?w=800&q=80", 14.3240, 10.5870);
        addClassrooms(ltyMaroua, List.of(
            cr("2nde Technique",          fr("seconde")),
            cr("1ère Technique Méca.",    fr("premiere")),
            cr("Tle F2 Électronique",     fr("terminale")),
            cr("Tle G2 Commerce",         fr("terminale"))
        ));

        School univMaroua = addSchool("Université de Maroua", "Maroua",
            "Créée en 2008, l'Université de Maroua est la grande université publique de l'Extrême-Nord. " +
            "Avec ses facultés des sciences de l'éducation, arts et lettres, sciences sociales et des " +
            "grandes écoles (ISS, ENSET), elle répond aux besoins académiques d'une région densément peuplée.",
            "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=80", 14.3280, 10.5980);
        addClassrooms(univMaroua, List.of(
            cr("L1 Sciences de l'Éducation",   univ("lettres")),
            cr("L2 Lettres & Langues",         univ("lettres")),
            cr("L3 Histoire & Géographie",     univ("lettres")),
            cr("M1 Didactique des Langues",    univ("lettres")),
            cr("L1 Sciences Sociales",         univ("eco")),
            cr("L1 Droit",                     univ("droit"))
        ));

        /* ═══════════════════════════════════════════════════════════
         *  RÉGION ADAMAOUA — NGAOUNDÉRÉ
         * ═══════════════════════════════════════════════════════════ */

        School lyceeClaNgao = addSchool("Lycée Classique de Ngaoundéré", "Ngaoundéré",
            "Lycée public de référence dans la capitale de la région de l'Adamaoua, au centre du " +
            "Cameroun. Le Lycée Classique de Ngaoundéré accueille des élèves de toute la région et " +
            "des zones frontalières, avec des filières scientifiques et littéraires bien établies.",
            "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&q=80", 13.5831, 7.3267);
        addClassrooms(lyceeClaNgao, List.of(
            cr("6ème",  fr("sixieme")),   cr("5ème",  fr("cinquieme")),
            cr("4ème",  fr("quatrieme")), cr("3ème",  fr("troisieme")),
            cr("2nde C",fr("seconde")),   cr("Tle C", fr("terminale"))
        ));

        School lyceeBilNgao = addSchool("Lycée Bilingue de Ngaoundéré", "Ngaoundéré",
            "L'un des rares établissements bilingues du plateau de l'Adamaoua, le Lycée Bilingue de " +
            "Ngaoundéré forme des élèves dans les deux sous-systèmes. Il joue un rôle intégrateur " +
            "important dans une région au carrefour des cultures peule, mboum et bororo.",
            "https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=800&q=80", 13.5880, 7.3310);
        addClassrooms(lyceeBilNgao, List.of(
            cr("Form 1", en("form1")), cr("Form 3", en("form3")),
            cr("6ème",   fr("sixieme")), cr("3ème", fr("troisieme")),
            cr("Tle D",  fr("terminale"))
        ));

        School colStJosephNgao = addSchool("Collège Saint-Joseph de Ngaoundéré", "Ngaoundéré",
            "Institution catholique fondée par les Frères des Écoles Chrétiennes à Ngaoundéré, le " +
            "Collège Saint-Joseph est un établissement de référence dans la région de l'Adamaoua. " +
            "Reconnu pour ses valeurs chrétiennes et sa rigueur académique dans un contexte interculturel.",
            "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&q=80", 13.5750, 7.3200);
        addClassrooms(colStJosephNgao, List.of(
            cr("6ème",  fr("sixieme")),  cr("5ème", fr("cinquieme")),
            cr("4ème",  fr("quatrieme")),cr("3ème", fr("troisieme")),
            cr("2nde",  fr("seconde"))
        ));

        School univNgao = addSchool("Université de Ngaoundéré", "Ngaoundéré",
            "Fondée en 1993, l'Université de Ngaoundéré est la grande université publique du Grand " +
            "Centre du Cameroun. Avec ses facultés des sciences agro-industrielles, informatique, " +
            "sciences économiques et son IUT de Ngaoundéré, elle forme les cadres du plateau de l'Adamaoua.",
            "https://images.unsplash.com/photo-1594736797933-d0401ba2fe65?w=800&q=80", 13.5930, 7.3380);
        addClassrooms(univNgao, List.of(
            cr("L1 Agro-Industrie Alimentaire",  univ("sciences")),
            cr("L2 Chimie Industrielle",         univ("sciences")),
            cr("L3 Sciences & Techniques",       univ("ingenierie")),
            cr("M1 Génie des Procédés",          univ("ingenierie")),
            cr("L1 Sciences Éco & Gestion",      univ("eco")),
            cr("L1 Informatique",                univ("informatique")),
            cr("BTS Maintenance Industrielle",   univ("ingenierie"))
        ));

        /* ═══════════════════════════════════════════════════════════
         *  RÉGION EST — BERTOUA
         * ═══════════════════════════════════════════════════════════ */

        School lyceeClaBetr = addSchool("Lycée Classique de Bertoua", "Bertoua",
            "Principal établissement public de la capitale de la région de l'Est, le Lycée Classique de " +
            "Bertoua scolarise les jeunes d'une région aux ressources naturelles immenses mais sous-peuplée. " +
            "Il offre des formations secondaires générales avec un accent sur les sciences et les lettres.",
            "https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800&q=80", 13.6836, 4.5769);
        addClassrooms(lyceeClaBetr, List.of(
            cr("6ème",  fr("sixieme")),   cr("5ème",  fr("cinquieme")),
            cr("4ème",  fr("quatrieme")), cr("3ème",  fr("troisieme")),
            cr("2nde C",fr("seconde")),   cr("Tle C", fr("terminale"))
        ));

        School lyceeBilBetr = addSchool("Lycée Bilingue de Bertoua", "Bertoua",
            "Établissement public bilingue servant l'Est du Cameroun, région frontalière avec la RCA " +
            "et le Congo. Le Lycée Bilingue de Bertoua forme des jeunes bilingues capables d'intégrer " +
            "les deux systèmes éducatifs dans un contexte régional marqué par la diversité culturelle.",
            "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800&q=80", 13.6890, 4.5820);
        addClassrooms(lyceeBilBetr, List.of(
            cr("Form 1", en("form1")), cr("Form 3", en("form3")),
            cr("6ème",   fr("sixieme")), cr("3ème", fr("troisieme")),
            cr("Tle D",  fr("terminale"))
        ));

        School ghsBetr = addSchool("Government High School Bertoua", "Bertoua",
            "Établissement public secondaire anglophone de la région de l'Est, GHS Bertoua accueille " +
            "des élèves anglophones et bilingues dans une région à prédominance francophone. " +
            "Il joue un rôle important dans la promotion de l'anglais comme langue d'ouverture dans l'Est.",
            "https://images.unsplash.com/photo-1531492153880-5f37b8b20e34?w=800&q=80", 13.6780, 4.5720);
        addClassrooms(ghsBetr, List.of(
            cr("Form 1", en("form1")), cr("Form 3", en("form3")),
            cr("Form 5", en("form5"))
        ));

        School colCathBetr = addSchool("Collège Catholique de Bertoua", "Bertoua",
            "Établissement catholique privé de la région de l'Est, le Collège Catholique de Bertoua " +
            "offre un enseignement secondaire de qualité dans un cadre chrétien. Il est géré par le " +
            "diocèse de Bertoua et accueille des élèves des classes moyennes de la capitale de l'Est.",
            "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=800&q=80", 13.6750, 4.5700);
        addClassrooms(colCathBetr, List.of(
            cr("6ème",  fr("sixieme")),   cr("5ème",  fr("cinquieme")),
            cr("4ème",  fr("quatrieme")), cr("3ème",  fr("troisieme")),
            cr("2nde",  fr("seconde"))
        ));

        /* ═══════════════════════════════════════════════════════════
         *  RÉGION SUD — EBOLOWA
         * ═══════════════════════════════════════════════════════════ */

        School lyceeEbolowa = addSchool("Lycée d'Ebolowa", "Ebolowa",
            "Principal lycée public de la capitale de la région du Sud, le Lycée d'Ebolowa accueille " +
            "les élèves de la région Bulu et des zones frontalières avec le Gabon et la Guinée Équatoriale. " +
            "Il est reconnu pour ses formations scientifiques et la qualité de son corps enseignant.",
            "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=800&q=80", 11.1500, 2.9000);
        addClassrooms(lyceeEbolowa, List.of(
            cr("6ème",  fr("sixieme")),   cr("5ème",  fr("cinquieme")),
            cr("4ème",  fr("quatrieme")), cr("3ème",  fr("troisieme")),
            cr("2nde C",fr("seconde")),   cr("Tle C", fr("terminale"))
        ));

        School lyceeBilEbolowa = addSchool("Lycée Bilingue d'Ebolowa", "Ebolowa",
            "Établissement public bilingue de la région du Sud, le Lycée Bilingue d'Ebolowa forme des " +
            "élèves des deux sous-systèmes dans une région transfrontalière. Sa mission est de promouvoir " +
            "le bilinguisme comme atout dans les échanges avec les voisins anglophones de la sous-région.",
            "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&q=80", 11.1550, 2.9050);
        addClassrooms(lyceeBilEbolowa, List.of(
            cr("Form 1", en("form1")), cr("Form 3", en("form3")),
            cr("6ème",   fr("sixieme")), cr("3ème", fr("troisieme"))
        ));

        School lyceeSangmelima = addSchool("Lycée de Sangmélima", "Ebolowa",
            "Situé dans la ville de Sangmélima, capitale du département du Dja et Lobo, ce lycée public " +
            "est un établissement de référence dans le sud camerounais. Il perpétue un héritage académique " +
            "fort dans une ville historique marquée par la personnalité du leader panafricain Um Nyobé.",
            "https://images.unsplash.com/photo-1562774053-701939374585?w=800&q=80", 11.9800, 3.0102);
        addClassrooms(lyceeSangmelima, List.of(
            cr("6ème",  fr("sixieme")),   cr("5ème",  fr("cinquieme")),
            cr("4ème",  fr("quatrieme")), cr("3ème",  fr("troisieme")),
            cr("Tle C", fr("terminale"))
        ));

        School colNotreDameEbolowa = addSchool("Collège Notre-Dame d'Ebolowa", "Ebolowa",
            "Institution catholique de référence dans la région du Sud, fondée et gérée par le diocèse " +
            "d'Ebolowa. Le Collège Notre-Dame forme des élèves dans la tradition catholique avec un accent " +
            "sur la foi, la discipline et l'excellence académique dans les filières du secondaire général.",
            "https://images.unsplash.com/photo-1568792923760-d70635a89fdc?w=800&q=80", 11.1480, 2.8970);
        addClassrooms(colNotreDameEbolowa, List.of(
            cr("6ème",  fr("sixieme")),   cr("5ème",  fr("cinquieme")),
            cr("4ème",  fr("quatrieme")), cr("3ème",  fr("troisieme")),
            cr("2nde",  fr("seconde"))
        ));

        School ghsKribi = addSchool("Government High School Kribi", "Ebolowa",
            "Établissement public secondaire anglophone situé dans la ville balnéaire de Kribi, capitale " +
            "du département de l'Océan. GHS Kribi sert les communautés anglophones de la côte du Sud et " +
            "du nouveau port en eaux profondes, pôle économique en expansion rapide dans la région.",
            "https://images.unsplash.com/photo-1616400619175-5beda3a17896?w=800&q=80", 9.9086, 2.9398);
        addClassrooms(ghsKribi, List.of(
            cr("Form 1", en("form1")), cr("Form 3", en("form3")),
            cr("Form 5", en("form5"))
        ));

        // ── Accessoires EducConnect ──────────────────────────────────────
        if (accessoryRepo.count() == 0) {
            seedAccessory("Gourde inox 500ml", "Gourde en acier inoxydable, idéale pour l'école. Garde les boissons fraîches jusqu'à 12h. Sans BPA, facile à nettoyer.", new BigDecimal("3000"), "GOURDE", 50);
            seedAccessory("Gourde isotherme 750ml", "Double paroi isotherme : maintient chaud 8h ou froid 16h. Parfaite pour les longues journées scolaires.", new BigDecimal("6500"), "GOURDE", 30);
            seedAccessory("Gourde EducConnect édition spéciale", "Gourde officielle EducConnect 500ml, logo imprimé. Résistante aux chocs, couvercle anti-fuite.", new BigDecimal("4500"), "GOURDE", 40);

            seedAccessory("Sac à dos scolaire 20L", "Sac robuste avec compartiment principal, poche frontale et bretelles rembourrées. Tissu polyester 600D résistant. Capacité 20L.", new BigDecimal("5000"), "SAC_A_DOS", 25);
            seedAccessory("Sac à dos waterproof premium 30L", "Sac imperméable grande capacité avec compartiment PC 15\". Sangles ergonomiques, idéal pour les lycéens et étudiants.", new BigDecimal("13000"), "SAC_A_DOS", 15);
            seedAccessory("Sac à dos EducConnect 25L", "Sac brandé EducConnect, double compartiment, logo brodé. Tissu oxford résistant, design exclusif.", new BigDecimal("8500"), "SAC_A_DOS", 20);

            seedAccessory("Trousse garnie complète", "Contient : 10 stylos bille, 2 stylos plume, 4 crayons, gomme, règle 20cm, taille-crayon. Prête à l'emploi dès la rentrée.", new BigDecimal("3500"), "PAPETERIE", 60);
            seedAccessory("Agenda scolaire 2025-2026", "320 pages, couverture rigide, planning hebdo et mensuel, calendrier officiel Cameroun. Parfait pour l'organisation scolaire.", new BigDecimal("2500"), "PAPETERIE", 50);
            seedAccessory("Set de géométrie complet", "Règle 30cm, équerre 45°, rapporteur 180°, compas, crayon HB. Boîte métal robuste, homologué examens nationaux.", new BigDecimal("2000"), "PAPETERIE", 80);
            seedAccessory("Bloc-notes A5 (lot de 3)", "3 blocs de 80 pages, papier 80g, quadrillé séyès. Idéal pour les prises de notes rapides en cours.", new BigDecimal("1500"), "PAPETERIE", 100);

            seedAccessory("Calculatrice scientifique Casio fx-82MS", "240 fonctions, solaire + pile. Homologuée pour le BAC, BEPC et concours. La référence au Cameroun.", new BigDecimal("8500"), "ELECTRONIQUE", 20);
            seedAccessory("Clé USB 32GB EducConnect", "USB 3.0 haute vitesse, 32GB, avec logo EducConnect. Stockez vos cours, devoirs et ressources scolaires.", new BigDecimal("3000"), "ELECTRONIQUE", 40);

            seedAccessory("Blouse scolaire", "Blouse réglementaire 65% polyester 35% coton, lavage 40°C. Disponible en blanc ou bleu marine. Taille unique ajustable.", new BigDecimal("4000"), "TENUE", 35);
            seedAccessory("Casquette EducConnect", "Casquette ajustable avec logo EducConnect brodé. 100% coton, protection solaire UV 30+. Disponible en bleu et noir.", new BigDecimal("3500"), "TENUE", 45);
            seedAccessory("T-shirt EducConnect", "T-shirt officiel 100% coton peigné, sérigraphie haute résistance. Disponible en S, M, L, XL. Unisexe.", new BigDecimal("5000"), "TENUE", 30);

            System.out.println("🛍️ " + accessoryRepo.count() + " accessoires EducConnect chargés.");
        }

        System.out.printf("✅ DataSeeder terminé — %d établissements chargés dans les 10 régions du Cameroun !%n",
            schoolRepo.count());
    }

    private void seedAccessory(String name, String description, BigDecimal price, String category, int stock) {
        Accessory a = new Accessory();
        a.setName(name);
        a.setDescription(description);
        a.setPrice(price);
        a.setCategory(category);
        a.setStock(stock);
        a.setAvailable(true);
        accessoryRepo.save(a);
    }

    /* ─────────────────────────────────────────────────────────────
     *  Méthodes utilitaires
     * ───────────────────────────────────────────────────────────── */

    private String[] cr(String name, String supplies) {
        return new String[]{name, supplies};
    }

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

    /* ─── Fournitures système francophone ─── */
    private String fr(String level) {
        String base =
            "Cahier 200 pages grands carreaux:500|" +
            "Cahier 100 pages petits carreaux:300|" +
            "Stylos bille bleu (lot de 5):500|" +
            "Crayon HB (lot de 5):400|" +
            "Règle graduée 30 cm:300|" +
            "Gomme blanche:150|" +
            "Taille-crayon:100|" +
            "Compas scolaire:800|" +
            "Rapporteur 360°:400|" +
            "Équerre 30/60°:350|" +
            "Sac à dos scolaire:5000|" +
            "Dictionnaire Larousse poche:3500";
        return switch (level) {
            case "sixieme", "cinquieme" -> base;
            case "quatrieme", "troisieme" ->
                base + "|Atlas de géographie:2500|Cahier de dessin A4:600";
            case "seconde" ->
                base + "|Calculatrice scientifique Casio:8000|Manuel de Mathématiques 2nde:3000";
            case "premiere" ->
                base + "|Calculatrice scientifique Casio:8000|Manuel de Physique-Chimie 1ère:2800|Recueil littéraire:2500";
            case "terminale" ->
                base + "|Calculatrice Casio fx-991ES Plus:9000|Manuel de Maths Terminale:3500|" +
                "Manuel de Physique Terminale:3200|Annales corrigées BAC:4000|Blouse de laboratoire:2500";
            default -> base;
        };
    }

    /* ─── Fournitures système anglophone ─── */
    private String en(String level) {
        String base =
            "Exercise book 200 pages:500|" +
            "Exercise book 100 pages:300|" +
            "Biro pens blue (5 pack):500|" +
            "Pencils HB (5 pack):400|" +
            "30 cm Ruler:300|" +
            "Eraser:150|" +
            "Pencil sharpener:100|" +
            "Compass set:800|" +
            "Protractor:400|" +
            "Set square 30/60°:350|" +
            "School bag:5000|" +
            "Oxford English Dictionary:3500";
        return switch (level) {
            case "form1", "form2" -> base;
            case "form3" ->
                base + "|Geography Atlas:2500|Drawing book A4:600";
            case "form5" ->
                base + "|Scientific Calculator Casio:8000|Mathematics Textbook:3000|Biology Textbook:2800";
            case "lowerSixth" ->
                base + "|Casio fx-991 Calculator:9000|Advanced Mathematics:4000|Physics Textbook:3200|Chemistry Textbook:3200";
            case "upperSixth" ->
                base + "|Casio fx-991 Calculator:9000|A-Level Past Papers (5 volumes):4500|" +
                "Advanced Physics:3500|Advanced Chemistry:3500|Lab Coat:2500|Graph paper pad:600";
            default -> base;
        };
    }

    /* ─── Fournitures université ─── */
    private String univ(String filiere) {
        String base =
            "Ramette de papier A4 (500 feuilles):3500|" +
            "Stylos bille (boîte de 10):800|" +
            "Classeur à anneaux A4:1500|" +
            "Chemises cartonnées (lot de 10):1200|" +
            "Clé USB 32 Go:5000|" +
            "Bloc-notes A4 spiral:600|" +
            "Calculatrice Casio fx-991ES Plus:9000|" +
            "Sac à dos université:7500";
        return switch (filiere) {
            case "droit" ->
                base + "|Code civil camerounais:8000|Code pénal OHADA:7500|Précis de droit des affaires:9000|Revue juridique:3000";
            case "medecine" ->
                base + "|Stéthoscope Littmann:25000|Atlas d'anatomie humaine:15000|Blouse blanche:5000|Tensiomètre:12000|Lampe stylo:3500";
            case "ingenierie" ->
                base + "|Manuel de résistance des matériaux:6000|Instrument de dessin technique:4500|Règle T:2500|Équerre technique:2000";
            case "informatique" ->
                base + "|Manuel d'algorithmique & structures de données:5500|Cours de Java EE:4000|" +
                "Introduction aux bases de données:4500|Abonnement GitHub Student:0";
            case "lettres" ->
                base + "|Dictionnaire de linguistique Larousse:4500|Anthologie de littérature africaine:3500|" +
                "Grammaire Grevisse (Le bon usage):5000|Œuvres complètes imposées:3000";
            case "eco" ->
                base + "|Manuel de macroéconomie:6000|Statistiques pour économistes:5500|" +
                "Comptabilité générale SYSCOHADA:7500|Atlas économique de l'Afrique:4000";
            case "sciences" ->
                base + "|Chimie générale et organique:5500|Biologie cellulaire et moléculaire:5000|" +
                "Physique pour scientifiques:5000|TP Labo — consommables annuels:3500";
            default -> base;
        };
    }
}
