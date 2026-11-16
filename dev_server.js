const express = require('express');
const path = require('node:path');

const PORT = 3000;
const PUBLIC_DIR = 'docs';
const INDEX_PAGE = 'index.html';

const app = express();

app.use(express.static(path.join(__dirname, PUBLIC_DIR)));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, PUBLIC_DIR, INDEX_PAGE));
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT} - http://localhost:${PORT}/`);
});