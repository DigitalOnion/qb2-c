# qb-engine

Node.js + Express API web service with JWT authentication, written in TypeScript.

## Setup

```bash
npm install
cp .env.example .env   # then set JWT_SECRET to a long random string
npm run build          # compile src/ (TypeScript) into dist/
npm start              # run the compiled server
```

For development, `npm run dev` runs the TypeScript sources directly with
[tsx](https://tsx.is) and restarts on changes. `npm run typecheck` type-checks
without writing any files.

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

Send a JSON body with `username` and `password`. The domain is taken from the
request's hostname (for now the only domain is `qb`). If the domain, username
and password match a known user, the response contains a signed JWT whose
payload includes `sub` (the username) and `domain`. Otherwise it returns
`401 { "error": "Invalid domain, username or password" }`.

There is no database yet: users are kept in an in-memory map in
[src/middleware/auth.ts](src/middleware/auth.ts) (`Luis`, `Elvi`, `Sofi`).
Usernames and passwords are case-sensitive.

To log in locally, `qb` must resolve to this machine: add `127.0.0.1 qb` to
`/etc/hosts` (or send `-H 'Host: qb'` to `localhost:3000`).

```bash
TOKEN=$(curl -s -X POST qb:3000/login -H 'Content-Type: application/json' \
  -d '{"username":"Luis","password":"frijoles"}' | node -pe 'JSON.parse(require("fs").readFileSync(0)).token')
curl qb:3000/me -H "Authorization: Bearer $TOKEN"
```
