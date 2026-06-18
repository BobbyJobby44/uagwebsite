const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { run, get, all } = require('../db');
const { verifyToken } = require('./auth');

const router = express.Router();

// List plots (filter by ownerId optional)
router.get('/', verifyToken, async (req, res) => {
  try {
    const ownerId = req.query.ownerId;
    let sql = 'SELECT id, name, area, value, ownerId, createdAt FROM plots';
    const params = [];
    if (ownerId) {
      sql += ' WHERE ownerId = ?';
      params.push(ownerId);
    }
    const plots = await all(sql, params);
    res.json(plots);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Get plot valuation using CMA integration if available
router.post('/value', verifyToken, async (req, res) => {
  const { plotId } = req.body;
  if (!plotId) return res.status(400).json({ error: 'plotId required' });
  try {
    const plot = await get('SELECT * FROM plots WHERE id = ?', [plotId]);
    if (!plot) return res.status(404).json({ error: 'Plot not found' });

    // Try to call local CMA integration if present
    try {
      const adapter = require('../cma-adapter');
      if (adapter && typeof adapter.estimate === 'function') {
        const val = await adapter.estimate(plot);
        return res.json({ plotId, value: val });
      }
    } catch (e) {
      console.error('CMA adapter error', e);
    }

    // Placeholder valuation: base value or area * 1000
    const value = plot.value || (plot.area ? plot.area * 1000 : 1000);
    res.json({ plotId, value });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Assign plot to an owner (company or account owner)
router.post('/assign', verifyToken, async (req, res) => {
  const { plotId, ownerId } = req.body;
  if (!plotId || !ownerId) return res.status(400).json({ error: 'plotId and ownerId required' });
  try {
    const plot = await get('SELECT * FROM plots WHERE id = ?', [plotId]);
    if (!plot) return res.status(404).json({ error: 'Plot not found' });

    await run('UPDATE plots SET ownerId = ? WHERE id = ?', [ownerId, plotId]);
    const updated = await get('SELECT * FROM plots WHERE id = ?', [plotId]);
    res.json({ ok: true, plot: updated });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
