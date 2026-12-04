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

| Method | Path     | Auth   | Response                                   |
|--------|----------|--------|--------------------------------------------|
| GET    | `/hello` | none   | `Hello World` (text)                       |
| POST   | `/login` | none   | `{ token, expiresIn }` (always succeeds for now) |
| GET    | `/me`    | Bearer | `{ user }` decoded from the token          |

```bash
TOKEN=$(curl -s -X POST localhost:3000/login -H 'Content-Type: application/json' \
  -d '{"username":"alice"}' | node -pe 'JSON.parse(require("fs").readFileSync(0)).token')
curl localhost:3000/me -H "Authorization: Bearer $TOKEN"
```
