const jwt = require('jsonwebtoken');

// Copy the JWT settings from the environment (.env) into res.locals.
function loadJwtConfig(res) {
  res.locals.jwtSecret = process.env.JWT_SECRET;
  res.locals.jwtExpiresIn = process.env.JWT_EXPIRES_IN;
}

// Protects a route: requires a valid "Authorization: Bearer <token>" header.
// On success the decoded token payload is available as res.locals.user.
function requireLogin(req, res, next) {
  loadJwtConfig(res);

  const header = req.get('Authorization') || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Missing or malformed Authorization header' });
  }

  try {
    res.locals.user = jwt.verify(token, res.locals.jwtSecret);
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
}

// Logs a user in and issues a JWT.
// TODO: add real credential checks; for now it always succeeds.
function login(req, res) {
  loadJwtConfig(res);

  const username = (req.body && req.body.username) || 'guest';
  const token = jwt.sign({ sub: username }, res.locals.jwtSecret, {
    expiresIn: res.locals.jwtExpiresIn,
  });

  res.json({ token, expiresIn: res.locals.jwtExpiresIn });
}

module.exports = { requireLogin, login };
