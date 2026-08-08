# LIVRABLE — EducConnect Cameroun (Analyse + Renforcement + Paiements + Fournitures officielles)

> Travail effectué par Captain Hermes sur le repo `marvin6prog/educonnect-cameroon` (clone local `/root/educonnect-cameroon`).
> Date : 2026-08-08.

---

## 0. TROIS RÉALITÉS DURES (à lire avant de crier au miracle)

1. **Stripe NE fonctionne PAS au Cameroun.** Vérifié sur stripe.com/global : les comptes camerounais
   ne sont pas supportés. Stripe a donc été **exclu** des moyens de paiement. Les deux opérateurs
   réellement disponibles au Cameroun sont **Orange Money** et **MTN MoMo** — ils sont intégrés.
2. **Il n'existe PAS de dataset ouvert "tous les établissements du Cameroun"** publié par le ministère.
   (data.gouv.fr = France, data.gov.ma = Maroc — pas le Cameroun.) On n'a donc **PAS inventé** 20 000
   écoles. Le seeder existant contient déjà ~85 établissements RÉELS (Lycée Leclerc, UB, UDla, etc.)
   répartis sur les 10 régions. Voir §4 pour obtenir l'annuaire officiel légalement.
3. **Les listes de fournitures officielles SONT réelles** : 3 PDFs officiels du MINESEC ont été
   téléchargés et OCRisés (voir §3). Le contenu extrait est authentique (titres, auteurs, éditeurs,
   prix en FCFA). L'OCR n'est pas parfait (bruit sur les exposants de classe "6°"e"") → à valider
   avant import en base.

---

## 1. ANALYSE DU BACKEND (Spring Boot / Java 17 / PostgreSQL + PostGIS)

### Forces conservées
- Auth JWT (HS256) + BCrypt, OTP à **usage unique** (consommé atomiquement).
- Rôle **jamais** lu du client (forcé à USER/ADMIN côté serveur).
- CORS restreint aux origines localhost, CSRF désactivé (normal en stateless).

### Failles corrigées (SECU-1 → SECU-6)
| ID | Sévérité | Problème | Correction |
|----|----------|----------|------------|
| SECU-1 | CRITIQUE | `PaymentController` simulait tout (statut toujours PENDING, aucune trace) | Remplacé par `PaymentService` + adaptateurs réels (§2) |
| SECU-2 | HAUTE | Bind Jackson brut de l'entité `User` (injection de champs arbitraires) | DTO validés `RegisterRequest` / `ProfileUpdateRequest` (`@Valid`) |
| SECU-3 | HAUTE | `Order.paymentReference` accepté sans vérification → fausse commande "payée" | La commande passe en CONFIRMED **uniquement** sur callback opérateur vérifié |
| SECU-4 | MOYENNE | `findByEmail` sensible à la casse → doublons par casse | `findByEmailIgnoreCase` + email normalisé en minuscules |
| SECU-5 | MOYENNE | Secrets en clair (JWT, SMTP) dans `application.properties` / compose | Externalisés via `${ENV}` + `.env.example` (jamais commité) |
| SECU-6 | INFO | `ddl-auto=update` + `show-sql=true` en prod = fuite SQL | Profile `prod` : `ddl-auto=validate`, `show-sql=false` |

**Vérification** : `./mvnw clean compile` → **BUILD SUCCESS** (38 fichiers source).

---

## 2. ADAPTATEURS DE PAIEMENT (Orange Money + MTN MoMo)

Package `com.educconnect.school_service.payment` :
- `PaymentGateway` (interface commune : `initiate`, `queryStatus`).
- `OrangeMoneyGateway` — API Orange Money Web Payment (developer.orange.com/apis/om-webpay).
- `MtnMomoGateway` — MTN MoMo Collections / requestToPay (momodeveloper.mtn.com).
- `PaymentService` — orchestre init + confirmation, lie au `Payment` et à l'`Order`.
- `PaymentController` — `/api/payments/initiate` (auth), `/status/{ref}`, `/confirm/orange`, `/confirm/mtn`.

**Mode par défaut = SANDBOX** (aucun appel réseau) tant que les clés marchand ne sont pas fournies.
Dès que `ORANGE_API_KEY` / `MTN_SUBSCRIPTION_KEY` sont renseignées (via env/.env), les appels réels
s'activent. Le statut définitif est toujours validé par **interrogation de l'opérateur** (anti-fraude),
jamais cru depuis le corps du callback client.

### Pour activer en production (à TA charge)
1. Souscrire un contrat marchand Orange Money Cameroun + un abonnement MTN MoMo Collections.
2. Récupérer les clés (API key, merchant key, subscription key, primary key).
3. `cp educ-connect/.env.example educ-connect/.env` et renseigner les valeurs.
4. `ORANGE_SANDBOX=false` + `MTN_SANDBOX=false`, puis `docker compose up`.

---

## 3. FOURNITURES SCOLAIRES OFFICIELLES (MINESEC — extraites par OCR)

Dossier `/root/educonnect-cameroon/official-supplies/` :
- `Liste_des_materiels_didactiques.pdf` (MINESEC/NAMSMD, 342 Ko) — **officiel, scanné**.
- `liste_officielle_manuels_scolaires_ESGF_2023_2024.pdf` (3 Mo) — **officiel, scanné**.
- `Manuels_Enseignement_Secondaire_General_2022_2023.pdf` (333 Ko) — **officiel, scanné**.
- `esgf_ocr.txt`, `mat_ocr.txt`, `secgen_ocr.txt` — sorties OCR (tesseract, FR, psm 4).
- `official_supplies.json` — 618 lignes candidates structurées.
- `official_manuals_esgf_2023_2024.csv` — **64 manuels réellement extraits** (matière, titre, auteur,
  éditeur, prix FCFA) de la liste ESGF 2023/2024. Exemples réels : "L'Excellence en Français 6°"
  (Nanfah, NMI, 3500 F), "Interactions in English" (Michael Nama, CAMBRIDGE, 3400 F), "Planète Cameroun"
  (Botnem, EDICEF, 4200 F).
- `parse_official_supplies.py` — script réutilisable pour re-OCRiser / re-parser.

**Procédure de rattachement au backend** : les `Supply` du modèle sont liées aux `Classroom`.
On peut charger le CSV via un `DataSeeder` dédié (à ajouter) qui mappe chaque manuel officiel
à la classe correspondante. L'OCR doit être relu/corrigé avant import (bruit sur les exposants).

---

## 4. ÉTABLISSEMENTS DU CAMEROUN (annuaire officiel — marche à suivre)

Le seeder `DataSeeder.java` contient déjà ~85 établissements réels sur 10 régions. Pour étendre
à **tous** les établissements légalement :
- Demander l'annuaire officiel au **MINEDUB** (Ministère des Enseignements de Base) et au **MINESEC**
  (Secondaire) — division statistiques / bureau des examens.
- Ou utiliser les données publiées sur les sites officiels (minesec.gov.cm, minedub.cm) au cas par cas.
- **Ne jamais scraper/inventer** : un annuaire fantaisiste fausserait tout le produit.

---

## 5. COMMIT

Les changements sont commités en **local** uniquement (pas de `git push`) car :
- le token GitHub fourni dans le chat est **exposé** → à rotate immédiatement
  (GitHub → Settings → Developer settings → PAT → révoquer).
- `git push` nécessiterait ce token ou tes credentials ; tu décideras une fois le token rotaté.

Fichiers ajoutés/modifiés (résumé) :
- `school-service/.../entities/Payment.java` (nouveau)
- `school-service/.../repositories/PaymentRepository.java` (nouveau)
- `school-service/.../payment/*` (nouveau package : Gateway, Orange, MTN, Service)
- `school-service/.../controllers/PaymentController.java` (réécrit)
- `school-service/.../controllers/AuthController.java` (SECU-2/4)
- `school-service/.../dto/*` (nouveau : RegisterRequest, ProfileUpdateRequest)
- `school-service/.../repositories/UserRepository.java` (SECU-4)
- `school-service/.../resources/application.properties` + `application-prod.properties` (SECU-5/6)
- `educ-connect/docker-compose.yml` + `.env.example` (SECU-5)
- `official-supplies/*` (PDFs officiels + OCR + CSV + parser)
