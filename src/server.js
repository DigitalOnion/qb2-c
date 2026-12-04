const app = require('./app');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`qb2-c API listening on port ${PORT}`);
});
