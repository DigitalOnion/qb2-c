const express = require('express');
const { requireLogin, login } = require('./middleware/auth');

const app = express();

app.use(express.json());

app.get('/hello', (req, res) => {
  res.type('text/plain').send('Hello World');
});

app.post('/login', login);

app.get('/me', requireLogin, (req, res) => {
  res.json({ user: res.locals.user });
});

app.use((req, res) => {
  res.status(404).json({ error: 'Not Found' });
});

module.exports = app;
