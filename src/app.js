const express = require('express');

const app = express();

app.use(express.json());

app.get('/hello', (req, res) => {
  res.type('text/plain').send('Hello World');
});

app.use((req, res) => {
  res.status(404).json({ error: 'Not Found' });
});

module.exports = app;
