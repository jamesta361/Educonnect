# EducConnect — API Backend (Spring Boot) — Spécification réelle

Base URL (Docker) : `http://localhost:8081`
Base URL (dev local) : `http://localhost:8081`
Le frontend Vite proxifie `/api` → `http://localhost:8081` (voir `vite.config.js`).

Toutes les routes JSON. Auth via header `Authorization: Bearer <jwt>` sauf routes publiques.

---

## 1. AUTHENTIFICATION  `/api/auth`

| Méthode | Route | Auth | Description |
|---------|-------|------|-------------|
| POST | `/api/auth/register/init` | public | Étape 1 : génère + envoie OTP par email. Body `{ "email": "..." }` |
| POST | `/api/auth/register/verify` | public | Étape 2 : vérifie OTP, crée le compte. Body `{ "email","otp","nom","telephone","password" }` → renvoie `{ token, role, email, nom }` |
| POST | `/api/auth/register` | public | Inscription directe (DTO validé). Body `{ "nom","email","telephone":"+2376xxxxxxxx","password":">=8" }` |
| POST | `/api/auth/login` | public | Body `{ "email","password" }` → `{ token, role, email, nom }` |
| PUT  | `/api/auth/profile` | USER  | Body `{ "nom" }` (email lu du JWT) |
| PUT  | `/api/auth/change-password` | USER | Body `{ "currentPassword","newPassword" }` |

> Règle sécu : le rôle est **toujours forcé côté serveur** (jamais lu du client). Email normalisé en minuscules (insensible à la casse).

---

## 2. ÉCOLES  `/api/schools`

| Méthode | Route | Auth | Description |
|---------|-------|------|-------------|
| GET  | `/api/schools` | public | Liste toutes les écoles (GET public pour la carte/landing) |
| GET  | `/api/schools/{id}` | public | Détail d'une école |
| POST | `/api/schools` | ADMIN | Crée une école. Body `School` (name, city, biography, imageUrl, location Point) |
| PUT  | `/api/schools/{id}` | ADMIN | Met à jour (name, city, biography, imageUrl) |
| DELETE | `/api/schools/{id}` | ADMIN | Supprime |

> Le seeder charge ~85 écoles réelles des 10 régions au démarrage.

---

## 3. CLASSES  `/api/classrooms`

| Méthode | Route | Auth | Description |
|---------|-------|------|-------------|
| POST | `/api/classrooms` | ADMIN | Crée une classe liée à une école (`school.id` requis) |
| GET  | `/api/classrooms` | public | Toutes les classes |
| GET  | `/api/classrooms/school/{schoolId}` | public | Classes d'une école |
| GET  | `/api/classrooms/{id}` | public | Détail classe (avec fournitures) |

---

## 4. FOURNITURES  `/api/supplies`

| Méthode | Route | Auth | Description |
|---------|-------|------|-------------|
| POST | `/api/supplies` | ADMIN | Crée une fourniture liée à une classe (`classroom.id` requis) |
| GET  | `/api/supplies` | public | Toutes les fournitures |

> Les fournitures officielles (manuels MINESEC) sont dans `official-supplies/` (OCR) — à charger via un seeder dédié.

---

## 5. ACCESSOIRES (boutique)  `/api/accessories`

| Méthode | Route | Auth | Description |
|---------|-------|------|-------------|
| GET  | `/api/accessories` | public | Accessoires disponibles (`available=true`) |
| GET  | `/api/accessories/{id}` | public | Détail accessoire |
| POST | `/api/accessories` | ADMIN | Crée un accessoire |
| PUT  | `/api/accessories/{id}` | ADMIN | Met à jour |
| DELETE | `/api/accessories/{id}` | ADMIN | Supprime |

---

## 6. INSCRIPTIONS  `/api/enrollments`

| Méthode | Route | Auth | Description |
|---------|-------|------|-------------|
| POST | `/api/enrollments` | USER | Demande d'inscription. Body `{ "schoolId","studentName","parentEmail","desiredClass","parentName?","parentPhone?" }` |
| GET  | `/api/enrollments` | ADMIN | Toutes les inscriptions |
| GET  | `/api/enrollments/school/{schoolId}` | ADMIN | Inscriptions d'une école |
| GET  | `/api/enrollments/my` | USER  | Inscriptions du parent (email du JWT) |
| PUT  | `/api/enrollments/{id}/status` | ADMIN | Body `{ "status": "PENDING|ACCEPTED|REJECTED" }` → email notif parent |

---

## 7. COMMANDES  `/api/orders`

| Méthode | Route | Auth | Description |
|---------|-------|------|-------------|
| POST | `/api/orders` | USER | Crée commande. Body `{ "supplyIds":[...], "accessoryIds":[...], "totalAmount", "paymentReference"? }` → total calculé |
| GET  | `/api/orders` | ADMIN | Toutes les commandes |
| GET  | `/api/orders/my` | USER | Commandes de l'utilisateur |
| PUT  | `/api/orders/{id}/status` | ADMIN | Body `{ "status": "PENDING|CONFIRMED|DELIVERED" }` |

> La commande ne passe en `CONFIRMED` que lorsque le paiement est confirmé par l'opérateur (voir §8).

---

## 8. PAIEMENTS  `/api/payments`  (Orange Money + MTN MoMo)

| Méthode | Route | Auth | Description |
|---------|-------|------|-------------|
| POST | `/api/payments/initiate` | USER | Initie un paiement. Body `{ "method":"ORANGE_MONEY|MTN_MOMO", "phone":"+2376xxxxxxxx", "amount":<XAF>, "orderId":<id?>, "description":""? }` → `{ reference, operatorReference, status:PENDING, ussdHint }` |
| GET  | `/api/payments/status/{reference}` | USER | Statut du paiement |
| POST | `/api/payments/confirm/orange` | public* | Callback Orange Money. Body `{ "reference"|"order_id", ... }` → interroge Orange, marque SUCCESS + confirme l'Order |
| POST | `/api/payments/confirm/mtn` | public* | Callback MTN MoMo. Body `{ "externalId"|"reference", ... }` → interroge MTN, marque SUCCESS + confirme l'Order |

> *Les callbacks sont publics (l'opérateur les appelle sans JWT) mais le statut est **toujours vérifié**
> auprès de l'opérateur (anti-fraude) avant de marquer SUCCESS.
> Mode sandbox par défaut (aucun appel réseau) tant que `ORANGE_API_KEY` / `MTN_SUBSCRIPTION_KEY` ne sont pas fournis.

### Exemple flux (curl)
```bash
# 1) Login -> récupère $TOKEN
TOKEN=$(curl -s -X POST http://localhost:8081/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"user@x.com","password":"motdepasse"}' | jq -r .token)

# 2) Initier paiement Orange Money (sandbox)
curl -s -X POST http://localhost:8081/api/payments/initiate \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"method":"ORANGE_MONEY","phone":"+237690000000","amount":15000,"orderId":1}' | jq

# 3) Simuler le callback opérateur (sandbox)
curl -s -X POST http://localhost:8081/api/payments/confirm/orange \
  -H 'Content-Type: application/json' \
  -d '{"reference":"EC-XXXXXXXX","status":"SUCCESSFUL"}' | jq
```

---

## 9. SWAGGER / OPENAPI
- UI : `http://localhost:8081/swagger-ui.html`
- Spec : `http://localhost:8081/v3/api-docs`

---

## DOCKER — démarrage
```bash
cd educ-connect
cp .env.example .env          # renseigner JWT_SECRET + clés opérateurs (sandbox par défaut OK)
docker compose up --build     # PostGIS (5433) + backend (8081) + pgAdmin (5050)
# Frontend (autre terminal) :
cd ../educ-connect-frontend && npm install && npm run dev   # http://localhost:5173
```

> ⚠️ Stripe volontairement absent : non supporté au Cameroun (stripe.com/global).
> Orange Money + MTN MoMo uniquement.
