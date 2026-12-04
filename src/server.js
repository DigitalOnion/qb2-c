require('dotenv').config();

if (!process.env.JWT_SECRET || !process.env.JWT_EXPIRES_IN) {
  console.error('JWT_SECRET and JWT_EXPIRES_IN must be set (see .env.example)');
  process.exit(1);
}

const app = require('./app');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`qb2-c API listening on port ${PORT}`);
});
