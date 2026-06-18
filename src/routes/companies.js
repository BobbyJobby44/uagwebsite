const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { run, get, all } = require('../db');
const { verifyToken } = require('./auth');

const router = express.Router();

// Create a company
router.post('/', verifyToken, async (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: 'Name required' });
  try {
    const companyId = uuidv4();
    await run(
      'INSERT INTO companies (id, name, ownerId, createdAt) VALUES (?, ?, ?, ?)',
      [companyId, name, req.user.userId, Date.now()]
    );
    res.json({ id: companyId, name, ownerId: req.user.userId });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// List companies for authenticated user
router.get('/', verifyToken, async (req, res) => {
  try {
    const companies = await all('SELECT id, name, ownerId, createdAt FROM companies WHERE ownerId = ?', [req.user.userId]);
    res.json(companies);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Create an account under a company
router.post('/:companyId/accounts', verifyToken, async (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: 'Name required' });
  try {
    const company = await get('SELECT id, ownerId FROM companies WHERE id = ?', [req.params.companyId]);
    if (!company) return res.status(404).json({ error: 'Company not found' });
    if (company.ownerId !== req.user.userId) return res.status(403).json({ error: 'Not owner' });

    const accountId = uuidv4();
    await run(
      'INSERT INTO accounts (id, companyId, name, balance, createdAt) VALUES (?, ?, ?, 0, ?)',
      [accountId, req.params.companyId, name, Date.now()]
    );
    res.json({ id: accountId, companyId: req.params.companyId, name, balance: 0 });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// List accounts for a company
router.get('/:companyId/accounts', verifyToken, async (req, res) => {
  try {
    const company = await get('SELECT ownerId FROM companies WHERE id = ?', [req.params.companyId]);
    if (!company) return res.status(404).json({ error: 'Company not found' });
    if (company.ownerId !== req.user.userId) return res.status(403).json({ error: 'Not owner' });

    const accounts = await all(
      'SELECT id, companyId, name, balance, createdAt FROM accounts WHERE companyId = ?',
      [req.params.companyId]
    );
    for (const acc of accounts) {
      acc.subaccounts = await all('SELECT id, name, balance FROM subaccounts WHERE accountId = ?', [acc.id]);
    }
    res.json(accounts);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
