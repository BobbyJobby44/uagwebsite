const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const { initDB } = require('./src/db');

const { router: authRouter } = require('./src/routes/auth');
const companiesRouter = require('./src/routes/companies');
const accountsRouter = require('./src/routes/accounts');
const bankingRouter = require('./src/routes/banking');
const plotsRouter = require('./src/routes/plots');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Auth routes (no token required)
app.use('/api/auth', authRouter);

// Protected routes
app.use('/api/companies', companiesRouter);
app.use('/api/accounts', accountsRouter);
app.use('/api/banking', bankingRouter);
app.use('/api/plots', plotsRouter);

app.use(express.static(path.join(__dirname, 'public')));

const PORT = process.env.PORT || 3000;

async function start() {
  try {
    await initDB();
    console.log('Database initialized');
    app.listen(PORT, () => console.log(`Server listening on ${PORT}`));
  } catch (e) {
    console.error('Failed to start:', e);
    process.exit(1);
  }
}

start();
