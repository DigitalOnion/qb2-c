# qb2-c

Node.js + Express API web service with JWT authentication.

## Setup

```bash
npm install
cp .env.example .env   # then set JWT_SECRET to a long random string
npm start              # or: npm run dev (auto-restart on changes)
```

The server listens on port 3000 by default (override with `PORT`).

## Configuration (`.env`)

| Variable         | Purpose                                  |
|------------------|------------------------------------------|
| `JWT_SECRET`     | Secret used to sign and verify tokens    |
| `JWT_EXPIRES_IN` | Token lifetime, e.g. `1h`, `30m`, `7d`   |

## Endpoints

| Method | Path     | Auth   | Response                                          |
|--------|----------|--------|---------------------------------------------------|
| GET    | `/hello` | none   | `Hello World` (text)                              |
| POST   | `/login` | none   | `{ token, expiresIn }`, or 401 on bad credentials |
| GET    | `/me`    | Bearer | `{ user }` decoded from the token                 |

### `POST /login`

Send a JSON body with `username` and `password`. If they match a known user,
the response contains a signed JWT. Otherwise it returns
`401 { "error": "Invalid username or password" }`.

There is no database yet: users are kept in an in-memory map in
[src/middleware/auth.js](src/middleware/auth.js) (`Luis`, `Elvi`, `Sofi`).
Usernames and passwords are case-sensitive.

```bash
TOKEN=$(curl -s -X POST localhost:3000/login -H 'Content-Type: application/json' \
  -d '{"username":"Luis","password":"frijoles"}' | node -pe 'JSON.parse(require("fs").readFileSync(0)).token')
curl localhost:3000/me -H "Authorization: Bearer $TOKEN"
```
