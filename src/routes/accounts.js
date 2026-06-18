const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { run, get, all } = require('../db');
const { verifyToken } = require('./auth');

const router = express.Router();

// Get account
router.get('/:accountId', verifyToken, async (req, res) => {
  try {
    const acc = await get('SELECT * FROM accounts WHERE id = ?', [req.params.accountId]);
    if (!acc) return res.status(404).json({ error: 'Account not found' });
    acc.subaccounts = await all('SELECT id, name, balance FROM subaccounts WHERE accountId = ?', [acc.id]);
    res.json(acc);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Create subaccount
router.post('/:accountId/subaccounts', verifyToken, async (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: 'Name required' });
  try {
    const acc = await get('SELECT id FROM accounts WHERE id = ?', [req.params.accountId]);
    if (!acc) return res.status(404).json({ error: 'Account not found' });

    const subId = uuidv4();
    await run(
      'INSERT INTO subaccounts (id, accountId, name, balance, createdAt) VALUES (?, ?, ?, 0, ?)',
      [subId, req.params.accountId, name, Date.now()]
    );
    res.json({ id: subId, accountId: req.params.accountId, name, balance: 0 });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
