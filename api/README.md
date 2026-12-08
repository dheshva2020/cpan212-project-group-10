
# Recipe & Meal Planner API

Express REST API for the Recipe & Meal Planner.

## Requirements

- Node.js 24 or newer
- npm
- MongoDB or MongoDB Atlas
- Git Bash for curl testing

## Installation

From the `api` folder:

```bash
npm install
```

Copy `.env.example` to `.env` and configure the required environment variables.

## Environment Variables

| Variable | Description |
|---|---|
| PORT | API port, default 4000 |
| MONGODB_URI | MongoDB connection string |
| MEALDB_BASE_URL | TheMealDB API base URL |
| EXTERNAL_API_TIMEOUT_MS | External API timeout |
| CACHE_TTL_SECONDS | Recipe cache duration |
| SESSION_SECRET | Required private session secret |
| NODE_ENV | development or production |
| ALLOW_DB_RESET | Explicit permission to reset the test database |

Generate a secure session secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Store the generated value in `.env`.

Never commit actual environment files, database credentials, session secrets or session cookies.

The server refuses to start without SESSION_SECRET or MONGODB_URI.

## Database Seeding

Use a dedicated test database named `mealplanner_test`.

Set the following in the local `.env` file:

```env
NODE_ENV=development
ALLOW_DB_RESET=true
```

Run:

```bash
npm run seed
```

The seed script resets the application collections and creates:

- 2 test users
- 2 meals
- 30 meal plans
- Ownership relationships between users and records

WARNING: Seeding deletes existing application data. Never run it against a production database.

After seeding, set ALLOW_DB_RESET=false.

### Test Accounts

These credentials are for development testing only.

| User | Email | Password |
|---|---|---|
| User 1 | m5test@example.com | M5Test@2026 |
| User 2 | m5test2@example.com | M5Test@2026 |

## Running the API

Development mode:

```bash
npm run dev
```

Normal mode:

```bash
npm start
```

The API runs at:

http://localhost:4000

## Authentication Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register a user |
| POST | /api/auth/login | Log in |
| POST | /api/auth/logout | Destroy the session |
| GET | /api/auth/me | Return the authenticated user |

## Application Endpoints

| Method | Endpoint | Access |
|---|---|---|
| GET | /api/meals | Public |
| GET | /api/meals/:id | Public |
| POST | /api/meals | Authenticated |
| PUT | /api/meals/:id | Owner only |
| DELETE | /api/meals/:id | Owner only |
| GET | /api/meal-plans | Public |
| GET | /api/meal-plans/:id | Public |
| POST | /api/meal-plans | Authenticated |
| PUT | /api/meal-plans/:id | Owner only |
| DELETE | /api/meal-plans/:id | Owner only |
| GET | /api/recipes/search?q=chicken | Public |

## Password Security

- Email addresses must be unique.
- Passwords must contain at least 8 characters.
- Passwords cannot exceed 72 bytes.
- Passwords are hashed using bcryptjs.
- Password hashes are excluded from API responses.
- Invalid email and password combinations return the same 401 error.

## Session Management

Authentication uses express-session and connect-mongo.

Sessions are stored in MongoDB.

Session cookies use:

- httpOnly: true
- sameSite: lax
- secure: true in production
- 24-hour expiration

Session IDs are regenerated after successful registration and login.

Logout destroys the session and clears the session cookie.

## Authorization and Ownership

All create, update and delete operations require authentication.

Ownership is assigned by the server using the authenticated user.

Clients cannot assign ownership to another user.

Unauthenticated requests return 401 Unauthorized.

Authenticated users attempting to update or delete another user's records receive 403 Forbidden.

## Security Middleware

Helmet provides HTTP security headers.

Express-rate-limit provides:

- General API limit: 200 requests per 15 minutes.
- Authentication limit: 20 requests per 15 minutes.
- HTTP 429 when the request limit is exceeded.

Mongoose sanitizeFilter is enabled to help protect database queries.

## Validation

POST and PUT requests are validated using Zod.

Invalid input returns HTTP 400.

Unknown resource IDs return HTTP 404.

Duplicate email registration returns HTTP 409.

## External API

Recipe search uses TheMealDB.

The server uses:

- Server-side fetch
- AbortSignal.timeout()
- In-memory caching with expiry
- Cache-hit logging
- HTTP 502 for external API errors
- HTTP 504 for timeouts

Request the same recipe search twice:

GET /api/recipes/search?q=chicken

The second request should produce a cache-hit message.

## Testing

Run the database seed before testing.

Start the API and open a separate Git Bash terminal.

Run the following commands in order.

### 1. Unauthenticated Current User

```bash
curl -i http://localhost:4000/api/auth/me
```

Expected: 401 Unauthorized.

### 2. Register a New User

```bash
curl -i -c jar.txt -b jar.txt \
  -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Curl Test User","email":"curltest@example.com","password":"CurlTest2026!"}'
```

Expected: 201 Created.

### 3. Verify Registration Session

```bash
curl -i -c jar.txt -b jar.txt \
  http://localhost:4000/api/auth/me
```

Expected: 200 OK.

### 4. Logout

```bash
curl -i -c jar.txt -b jar.txt \
  -X POST http://localhost:4000/api/auth/logout
```

Expected: 200 OK.

### 5. Login with Incorrect Password

```bash
curl -i -X POST \
  http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"m5test@example.com","password":"WrongPassword2026"}'
```

Expected: 401 Unauthorized.

### 6. Create Meal Without Authentication

```bash
curl -i -X POST \
  http://localhost:4000/api/meals \
  -H "Content-Type: application/json" \
  -d '{"name":"Test Meal","category":"Lunch","ingredients":["rice"],"instructions":"Cook rice."}'
```

Expected: 401 Unauthorized.

### 7. Login as User 1

```bash
curl -i -c jar.txt -b jar.txt \
  -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"m5test@example.com","password":"M5Test@2026"}'
```

Expected: 200 OK.

### 8. Get Authenticated User

```bash
curl -i -c jar.txt -b jar.txt \
  http://localhost:4000/api/auth/me
```

Expected: 200 OK.

### 9. Create Authenticated Meal

```bash
curl -i -c jar.txt -b jar.txt \
  -X POST http://localhost:4000/api/meals \
  -H "Content-Type: application/json" \
  -d '{"name":"Authenticated Meal","category":"Lunch","ingredients":["rice"],"instructions":"Cook rice."}'
```

Expected: 201 Created with an owner field.

### 10. Update Own Meal

```bash
curl -i -c jar.txt -b jar.txt \
  -X PUT http://localhost:4000/api/meals/meal-1 \
  -H "Content-Type: application/json" \
  -d '{"name":"Updated Chicken Salad","category":"Lunch","ingredients":["chicken","lettuce"],"instructions":"Mix and serve."}'
```

Expected: 200 OK.

### 11. Update Own Meal Plan

```bash
curl -i -c jar.txt -b jar.txt \
  -X PUT http://localhost:4000/api/meal-plans/1 \
  -H "Content-Type: application/json" \
  -d '{"name":"Updated Meal Plan","date":"2026-12-08","notes":"Owner test","meals":[]}'
```

Expected: 200 OK.

### 12. Logout User 1

```bash
curl -i -c jar.txt -b jar.txt \
  -X POST http://localhost:4000/api/auth/logout
```

Expected: 200 OK.

### 13. Login as User 2

```bash
curl -i -c jar.txt -b jar.txt \
  -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"m5test2@example.com","password":"M5Test@2026"}'
```

Expected: 200 OK.

### 14. Update Another User's Meal

```bash
curl -i -c jar.txt -b jar.txt \
  -X PUT http://localhost:4000/api/meals/meal-1 \
  -H "Content-Type: application/json" \
  -d '{"name":"Unauthorized Update","category":"Lunch","ingredients":["rice"],"instructions":"Cook rice."}'
```

Expected: 403 Forbidden.

### 15. Delete Another User's Meal

```bash
curl -i -c jar.txt -b jar.txt \
  -X DELETE http://localhost:4000/api/meals/meal-1
```

Expected: 403 Forbidden.

### 16. Update Another User's Meal Plan

```bash
curl -i -c jar.txt -b jar.txt \
  -X PUT http://localhost:4000/api/meal-plans/1 \
  -H "Content-Type: application/json" \
  -d '{"name":"Unauthorized Plan","date":"2026-12-08","notes":"Security test","meals":[]}'
```

Expected: 403 Forbidden.

### 17. Delete Another User's Meal Plan

```bash
curl -i -c jar.txt -b jar.txt \
  -X DELETE http://localhost:4000/api/meal-plans/1
```

Expected: 403 Forbidden.

### 18. Logout User 2

```bash
curl -i -c jar.txt -b jar.txt \
  -X POST http://localhost:4000/api/auth/logout
```

Expected: 200 OK.

### 19. Verify Session Destruction

```bash
curl -i -c jar.txt -b jar.txt \
  http://localhost:4000/api/auth/me
```

Expected: 401 Unauthorized.

### 20. Rate Limiting

Run this test last because it temporarily blocks authentication requests.

```bash
for i in {1..25}; do
  printf "Request %s: " "$i"
  curl -s -o /dev/null -w "%{http_code}\n" \
    -X POST http://localhost:4000/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{}'
done
```

Expected: HTTP 429 after the authentication limit is exceeded.

### 21. Cleanup

Remove the local session cookie file:

```bash
rm -f jar.txt
```

Never commit jar.txt or other session cookie files.

## Milestone 5

M5 introduces user registration, password hashing, authentication, MongoDB-backed sessions, protected routes, resource ownership, security middleware and authentication testing.

Bruno requests are also provided for manual API testing.
