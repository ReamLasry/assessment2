const express = require('express');
const fs = require('fs/promises');
const path = require('path');
const router = express.Router();
const DATA_PATH = path.join(__dirname, '../../../data/items.json');

let CACHE = { items: null };

async function loadItems() {
  const stat = await fs.stat(DATA_PATH);
  if (!CACHE.items || CACHE.mtime !== stat.mtimeMs) {
    const raw = await fs.readFile(DATA_PATH, 'utf-8');
    CACHE.items = JSON.parse(raw);
    CACHE.mtime = stat.mtimeMs;
  }
  return CACHE.items;
}

// GET /api/items
router.get('/', async (req, res, next) => {
  try {
    const q = (req.query.q || '').toString().trim().toLowerCase();
    const page = Math.max(parseInt(req.query.page || '1', 10), 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit || '20', 10), 1), 500);
    const all = await loadItems();

    const filtered = q
      ? all.filter(it =>
          String(it.name || '').toLowerCase().includes(q) ||
          String(it.description || '').toLowerCase().includes(q)
        )
      : all;

    const total = filtered.length;
    const totalPages = Math.max(Math.ceil(total / limit), 1);
    const currentPage = Math.min(page, totalPages);

    const start = (currentPage - 1) * limit;
    const data = filtered.slice(start, start + limit);

    res.json({
      data,
      page: currentPage,
      limit,
      total,
      totalPages,
      hasPrev: currentPage > 1,
      hasNext: currentPage < totalPages
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/items/:id
router.get('/:id', async (req, res, next) => {
  try {
    const data = await loadItems();
    const item = data.find(i => i.id === parseInt(req.params.id));
    if (!item) {
      const err = new Error('Item not found');
      err.status = 404;
      throw err;
    }
    res.json(item);
  } catch (err) {
    next(err);
  }
});

// POST /api/items
router.post('/', async (req, res, next) => {
  try {
    const item = req.body;    
    const data = await loadItems();
    item.id = Date.now();
    const nextData = [...data, item];
    await fs.writeFile(DATA_PATH, JSON.stringify(nextData, null, 2), 'utf-8');
    CACHE.items = nextData;
    try {
      const stat = await fs.stat(DATA_PATH);
      CACHE.mtime = stat.mtimeMs;
    } catch {}
    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
});

module.exports = router;