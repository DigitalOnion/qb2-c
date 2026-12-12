import jwt, { SignOptions } from 'jsonwebtoken';
import { NextFunction, Request, Response } from 'express';

// Copy the JWT settings from the environment (.env) into res.locals.
// server.ts refuses to start unless both are set, so they are asserted as defined here.
function loadJwtConfig(res: Response): void {
  res.locals.jwtSecret = process.env.JWT_SECRET!;
  res.locals.jwtExpiresIn = process.env.JWT_EXPIRES_IN! as SignOptions['expiresIn'];
}

// Temporary in-memory user store (domain -> (username -> password)) until a database is added.
const users = new Map<string, Map<string, string>>([
  ['qb', new Map([
    ['Luis', 'frijoles'],
    ['Elvi', 'lentejas'],
    ['Sofi', 'habas'],
  ])],
]);

// Returns true if the domain exists, the username exists in that domain and the password matches,
// false otherwise.
function checkCredentials(domain: string, username: string, password: string): boolean {
  const domainUsers = users.get(domain);
  if (!domainUsers) {
    return false;
  }
  return domainUsers.has(username) && domainUsers.get(username) === password;
}

// Protects a route: requires a valid "Authorization: Bearer <token>" header.
// On success the decoded token payload is available as res.locals.user.
function requireLogin(req: Request, res: Response, next: NextFunction) {
  loadJwtConfig(res);

  const header = req.get('Authorization') || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Missing or malformed Authorization header' });
  }

  try {
    res.locals.user = jwt.verify(token, res.locals.jwtSecret);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
}

// Logs a user in and issues a JWT.
// The domain is the request's hostname.
// Responds 401 if the domain/username/password combination is not valid.
function login(req: Request, res: Response) {
  loadJwtConfig(res);

  const domain = req.hostname;
  const { username, password } = req.body || {};
  if (!checkCredentials(domain, username, password)) {
    return res.status(401).json({ error: 'Invalid domain, username or password' });
  }

  const token = jwt.sign({ sub: username, domain }, res.locals.jwtSecret, {
    expiresIn: res.locals.jwtExpiresIn,
  });

  res.json({ token, expiresIn: res.locals.jwtExpiresIn });
}

export { requireLogin, login, checkCredentials };

// How to test with curl
// ---------------------
// The login domain is taken from the request's hostname, so "qb" must resolve to this machine.
// Add it to /etc/hosts once:
//
//   echo '127.0.0.1 qb' | sudo tee -a /etc/hosts
//
// (Or skip /etc/hosts and send the header directly: add -H 'Host: qb' to the calls below,
// using localhost:3000 as the URL.)
//
// Log in and keep the token:
//
//   TOKEN=$(curl -s -X POST qb:3000/login -H 'Content-Type: application/json' \
//     -d '{"username":"Luis","password":"frijoles"}' | node -pe 'JSON.parse(require("fs").readFileSync(0)).token')
//
// Call a protected route with the token (the decoded payload includes the domain):
//
//   curl -s qb:3000/me -H "Authorization: Bearer $TOKEN"
//
// A wrong password, unknown user or unknown domain returns 401:
//
//   curl -s -X POST localhost:3000/login -H 'Content-Type: application/json' \
//     -d '{"username":"Luis","password":"frijoles"}'
//   # {"error":"Invalid domain, username or password"}
