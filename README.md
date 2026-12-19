# TP8 — API REST Laravel : Gestion d'une bibliothèque

**Licence Développement Web Full Stack et DevOps — Année universitaire 2026/2027**  
**Étudiant :** Abdelmounaim Skalli ([@Abdelmounaim12345](https://github.com/Abdelmounaim12345))  
**Enseignant :** Pr. Nefdaoui Aymane

Ce dépôt contient le projet de synthèse du TP8 : une API REST développée avec **Laravel** (dossier `backend/`, servie par **Laravel Herd**) et une interface Web développée avec **HTML, Bootstrap et JavaScript** (dossier `frontend/`). Les deux parties sont séparées et communiquent uniquement par HTTP/JSON via `fetch()`.

> **Répartition des rôles :** le **backend Laravel** tourne sous **Laravel Herd** à l'adresse `http://tp8-bibliotheque-api.test` (aucun `php artisan serve`) ; **XAMPP** ne fournit que le serveur MariaDB ; le **frontend** reste servi séparément sur `http://127.0.0.1:5500`.

---

## 1. Fonctionnalités

- Consulter le catalogue complet des livres (`GET /api/livres`)
- Consulter un livre par son identifiant (`GET /api/livres/{id}`), avec réponse 404 s'il n'existe pas
- Ajouter un livre avec validation des données (`POST /api/livres`) — réponse 201
- Modifier complètement un livre (`PUT /api/livres/{id}`)
- Modifier partiellement un livre (`PATCH /api/livres/{id}`) en conservant les champs non transmis
- Supprimer un livre (`DELETE /api/livres/{id}`) — réponse 204
- Interface Web : tableau dynamique, formulaire d'ajout, modification, suppression avec confirmation, messages de succès/erreur, actualisation automatique après chaque opération.

---

## 2. Structure du dépôt

```
tp8-bibliotheque-api/
├── backend/                 # API REST Laravel 13
│   ├── app/
│   │   ├── DTOs/Livre/              # CreateLivreDTO, UpdateLivreDTO
│   │   ├── Http/Controllers/Api/    # LivreController
│   │   ├── Http/Requests/Livre/     # StoreLivreRequest, UpdateLivreRequest
│   │   ├── Http/Resources/          # LivreResource
│   │   ├── Models/Livre.php         # Modèle Eloquent
│   │   └── Services/LivreService.php
│   ├── config/cors.php              # Origine autorisée : http://127.0.0.1:5500
│   ├── database/migrations/         # create_livres_table
│   ├── postman/                     # Collection Postman (13 requêtes)
│   ├── routes/api.php               # Routes REST /api/livres
│   └── tests/Feature/LivreApiTest.php
├── frontend/                # Interface Web (servie séparément)
│   ├── index.html
│   ├── css/style.css
│   └── js/app.js
└── README.md
```

Le fichier `backend/.env` et le dossier `backend/vendor/` ne sont **pas** versionnés (voir `.gitignore`).

---

## 3. Prérequis

- [Laravel Herd](https://herd.laravel.com/) (testé avec Herd 2.2.0 et PHP 8.5.13) : sert le backend Laravel
- PHP **8.3 ou plus** avec les extensions `pdo_mysql`, `mbstring`, `openssl` (fourni par Herd, ou PHP en ligne de commande)
- [Composer](https://getcomposer.org/)
- MariaDB / MySQL (par exemple via XAMPP)
- Un navigateur récent
- Python (facultatif, pour servir le frontend) ou l'extension VS Code « Live Server »

---

## 4. Installation et lancement

### 4.1 Backend (API Laravel)

```bash
# 1. Se placer dans le dossier backend
cd backend

# 2. Installer les dépendances PHP
composer install

# 3. Créer le fichier d'environnement
cp .env.example .env

# 4. Générer la clé de l'application
php artisan key:generate
```

Créer ensuite la base de données MariaDB :

```sql
CREATE DATABASE bibliotheque_tp8 CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Vérifier les paramètres de connexion dans `backend/.env` (valeurs par défaut pour XAMPP) :

```env
DB_CONNECTION=mariadb
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=bibliotheque_tp8
DB_USERNAME=root
DB_PASSWORD=
```

Puis créer les tables :

```bash
php artisan migrate
```

Enfin, déclarer le backend dans **Laravel Herd** et le démarrer :

```bash
cd backend
herd link tp8-bibliotheque-api
```

Herd crée le site `http://tp8-bibliotheque-api.test` pointant vers `backend/public`, démarre Nginx et PHP, et renseigne `APP_URL` dans `backend/.env`. Vérifier avec `herd links`, puis tester :

```bash
curl.exe http://tp8-bibliotheque-api.test/api/livres -H "Accept: application/json"
```

L'API est alors accessible sur `http://tp8-bibliotheque-api.test/api/livres`. Le backend est servi **uniquement par Laravel Herd** (ne pas lancer `php artisan serve`). MariaDB reste fourni par XAMPP.

### 4.2 Frontend (interface Web)

Dans un **second terminal**, à la racine du dépôt :

```bash
cd frontend
python -m http.server 5500 --bind 127.0.0.1
```

Ouvrir ensuite le navigateur à l'adresse : **http://127.0.0.1:5500**

> Le frontend doit impérativement être servi sur `http://127.0.0.1:5500` pour correspondre à l'origine autorisée dans `backend/config/cors.php`.  
> Avec VS Code Live Server, vérifier que l'adresse affichée est bien `http://127.0.0.1:5500`.
>
> Le frontend et le backend ont donc deux origines différentes (`http://127.0.0.1:5500` pour le frontend, `http://tp8-bibliotheque-api.test` pour le backend servi par Herd) : c'est la configuration CORS ci-dessous qui autorise les appels `fetch()`. La variable `API_URL` de `frontend/js/app.js` pointe vers `http://tp8-bibliotheque-api.test/api/livres`.

### 4.3 Configuration CORS

Le fichier `backend/config/cors.php` autorise uniquement l'origine du frontend local :

```php
'paths' => ['api/*'],
'allowed_methods' => ['*'],
'allowed_origins' => ['http://127.0.0.1:5500'],
'allowed_headers' => ['*'],
'supports_credentials' => false,
```

Après modification de cette configuration : `php artisan config:clear`.

---

## 5. Endpoints de l'API

| Méthode | URI | Action | Statuts possibles |
| --- | --- | --- | --- |
| GET | `/api/livres` | Liste de tous les livres | 200 |
| GET | `/api/livres/{id}` | Détail d'un livre | 200, 404 |
| POST | `/api/livres` | Ajouter un livre | 201, 422 |
| PUT | `/api/livres/{id}` | Modifier complètement un livre | 200, 404, 422 |
| PATCH | `/api/livres/{id}` | Modifier partiellement un livre | 200, 404, 422 |
| DELETE | `/api/livres/{id}` | Supprimer un livre | 204, 404 |

### Règles de validation

| Champ | Règles |
| --- | --- |
| `titre` | obligatoire, chaîne, 255 caractères maximum |
| `auteur` | obligatoire, chaîne, 150 caractères maximum |
| `prix` | obligatoire, nombre, positif ou nul, 2 décimales maximum |
| `quantite` | obligatoire, entier, positif ou nul |

En **PUT**, les quatre champs sont obligatoires. En **PATCH**, les champs absents restent inchangés ; la valeur `0` est acceptée pour `prix` et `quantite`.

### Exemples de réponses

```json
// POST /api/livres -> 201 Created
{
  "data": {
    "id": 3,
    "titre": "Clean Code",
    "auteur": "Robert C. Martin",
    "prix": 199.9,
    "quantite": 8,
    "created_at": "2026-12-19T09:22:32.000000Z",
    "updated_at": "2026-12-19T09:22:32.000000Z"
  }
}
```

```json
// POST /api/livres (titre vide, prix négatif) -> 422
{
  "message": "Le titre est obligatoire. (and 1 more error)",
  "errors": {
    "titre": ["Le titre est obligatoire."],
    "prix": ["Le prix doit être positif ou nul."]
  }
}
```

```json
// GET /api/livres/9999 -> 404 Not Found
{ "message": "Ressource introuvable." }
```

### Exemple avec cURL

```bash
curl -X POST http://tp8-bibliotheque-api.test/api/livres \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -d '{"titre":"Clean Code","auteur":"Robert C. Martin","prix":199.90,"quantite":8}'
```

---

## 6. Tests

### Tests automatisés PHPUnit

```bash
cd backend
php artisan test
```

La suite `tests/Feature/LivreApiTest.php` couvre la consultation, la création, les validations, la modification complète/partielle et la suppression (12 tests, 40 assertions ; exécutés aussi avec `herd php artisan test`).

### Collection Postman

Le fichier `backend/postman/TP8-Bibliotheque.postman_collection.json` contient les 7 scénarios de l'exercice 5 et 3 cas d'erreur complémentaires (13 requêtes avec assertions automatiques).

1. Importer le fichier dans Postman (**Import → Files**).
2. Vérifier la variable de collection `base_url = http://tp8-bibliotheque-api.test` (serveur Herd).
3. Lancer les requêtes dans l'ordre, ou utiliser le Collection Runner.

La variable `livre_id` est automatiquement renseignée par le script de test de la requête « 2. Ajouter un livre valide ».

---

## 7. Architecture du backend

```
Requête HTTP
  → Route (routes/api.php)
    → Form Request (validation : 422 si invalide)
      → Contrôleur API (LivreController)
        → DTO (transport des données validées)
          → Service (LivreService : traitement métier)
            → Modèle Eloquent (Livre) → MariaDB
          ← API Resource (LivreResource : champs exposés en JSON)
  ← Réponse JSON + statut HTTP adapté
```

- **Form Request** : valide les données et centralise les messages d'erreur en français.
- **DTO** : transporte uniquement les données validées et typées.
- **Service** : isole le traitement métier (CRUD via Eloquent) et facilite les tests.
- **API Resource** : contrôle la représentation JSON renvoyée au client.
- **Contrôleur** : reste mince, il coordonne la requête et la réponse HTTP.

---

## 8. Processus Git et GitHub suivi

Le travail a été réalisé sur une branche `dev` à partir de `main`, avec une branche dédiée par fonctionnalité et une Pull Request fusionnée vers `dev` pour chacune :

| Branche | Fonctionnalité | Pull Request |
| --- | --- | --- |
| `feature/01-model-migration` | Projet Laravel, configuration MariaDB, migration et modèle `Livre` | #1 |
| `feature/02-api-crud` | Validation, DTO, service, ressource, contrôleur, routes, tests et collection Postman | #2 |
| `feature/03-frontend-integration` | Interface Web Bootstrap/JS et configuration CORS | #3 |
| `feature/04-documentation` | Documentation et consignes de lancement | #4 |
| `feature/05-herd-backend` | Backend servi par Laravel Herd (`http://tp8-bibliotheque-api.test`), mise à jour du frontend, de la collection Postman et du README | #6 |

Une fois toutes les fonctionnalités intégrées et testées sur `dev`, une Pull Request finale `dev → main` (#5, puis #7 après la bascule vers Herd) a été ouverte puis fusionnée : la version finale est disponible sur la branche `main`.
