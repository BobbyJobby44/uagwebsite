const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { run, get, all } = require('../db');
const { verifyToken } = require('./auth');

const router = express.Router();

// Deposit into an account or subaccount
router.post('/deposit', verifyToken, async (req, res) => {
  const { accountId, subaccountId, amount } = req.body;
  if (!accountId || !amount) return res.status(400).json({ error: 'accountId and amount required' });
  try {
    const acc = await get('SELECT * FROM accounts WHERE id = ?', [accountId]);
    if (!acc) return res.status(404).json({ error: 'Account not found' });

    const amt = Number(amount);
    if (Number.isNaN(amt) || amt <= 0) return res.status(400).json({ error: 'Invalid amount' });

    let txId = uuidv4();
    if (subaccountId) {
      const sub = await get('SELECT * FROM subaccounts WHERE id = ? AND accountId = ?', [subaccountId, accountId]);
      if (!sub) return res.status(404).json({ error: 'Subaccount not found' });
      const newBalance = sub.balance + amt;
      await run('UPDATE subaccounts SET balance = ? WHERE id = ?', [newBalance, subaccountId]);
      await run(
        'INSERT INTO transactions (id, accountId, subaccountId, type, amount, previousBalance, newBalance, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [txId, accountId, subaccountId, 'deposit', amt, sub.balance, newBalance, Date.now()]
      );
    } else {
      const newBalance = acc.balance + amt;
      await run('UPDATE accounts SET balance = ? WHERE id = ?', [newBalance, accountId]);
      await run(
        'INSERT INTO transactions (id, accountId, type, amount, previousBalance, newBalance, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [txId, accountId, 'deposit', amt, acc.balance, newBalance, Date.now()]
      );
    }

    const updated = await get('SELECT * FROM accounts WHERE id = ?', [accountId]);
    res.json({ ok: true, account: updated });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Withdraw from account or subaccount
router.post('/withdraw', verifyToken, async (req, res) => {
  const { accountId, subaccountId, amount } = req.body;
  if (!accountId || !amount) return res.status(400).json({ error: 'accountId and amount required' });
  try {
    const acc = await get('SELECT * FROM accounts WHERE id = ?', [accountId]);
    if (!acc) return res.status(404).json({ error: 'Account not found' });

    const amt = Number(amount);
    if (Number.isNaN(amt) || amt <= 0) return res.status(400).json({ error: 'Invalid amount' });

    let txId = uuidv4();
    if (subaccountId) {
      const sub = await get('SELECT * FROM subaccounts WHERE id = ? AND accountId = ?', [subaccountId, accountId]);
      if (!sub) return res.status(404).json({ error: 'Subaccount not found' });
      if (sub.balance < amt) return res.status(400).json({ error: 'Insufficient funds' });
      const newBalance = sub.balance - amt;
      await run('UPDATE subaccounts SET balance = ? WHERE id = ?', [newBalance, subaccountId]);
      await run(
        'INSERT INTO transactions (id, accountId, subaccountId, type, amount, previousBalance, newBalance, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [txId, accountId, subaccountId, 'withdraw', amt, sub.balance, newBalance, Date.now()]
      );
    } else {
      if (acc.balance < amt) return res.status(400).json({ error: 'Insufficient funds' });
      const newBalance = acc.balance - amt;
      await run('UPDATE accounts SET balance = ? WHERE id = ?', [newBalance, accountId]);
      await run(
        'INSERT INTO transactions (id, accountId, type, amount, previousBalance, newBalance, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [txId, accountId, 'withdraw', amt, acc.balance, newBalance, Date.now()]
      );
    }

    const updated = await get('SELECT * FROM accounts WHERE id = ?', [accountId]);
    res.json({ ok: true, account: updated });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Get transaction history for an account
router.get('/:accountId/history', verifyToken, async (req, res) => {
  try {
    const transactions = await all(
      'SELECT * FROM transactions WHERE accountId = ? ORDER BY timestamp DESC',
      [req.params.accountId]
    );
    res.json(transactions);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Export transactions as CSV
router.get('/:accountId/export-csv', verifyToken, async (req, res) => {
  try {
    const transactions = await all(
      'SELECT id, type, amount, previousBalance, newBalance, timestamp FROM transactions WHERE accountId = ? ORDER BY timestamp DESC',
      [req.params.accountId]
    );
    let csv = 'Transaction ID,Type,Amount,Previous Balance,New Balance,Date\n';
    transactions.forEach(t => {
      const date = new Date(t.timestamp).toISOString();
      csv += `${t.id},${t.type},${t.amount},${t.previousBalance},${t.newBalance},"${date}"\n`;
    });
    res.set('Content-Type', 'text/csv');
    res.set('Content-Disposition', 'attachment; filename=transactions.csv');
    res.send(csv);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
