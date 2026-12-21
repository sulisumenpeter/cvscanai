require('dotenv').config();
const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '5mb' }));
app.use(express.static(path.join(__dirname, 'public')));

for (const route of ['analyze', 'interview', 'matcher', 'coverletter']) {
  app.all('/api/' + route, require('./api/' + route));
}

app.use('/api', (req, res) => res.status(404).json({ error: 'Unknown API route' }));
app.use((err, req, res, next) => {
  const status = err.status || 500;
  res.status(status).json({ error: status === 413 ? 'Payload too large' : 'Request failed' });
});

if (require.main === module) {
  app.listen(PORT, () => console.log(`🚀 Sulisumen Peter Hub: AI Active on ${PORT}`));
}

module.exports = app;
