const express = require('express');
const fs = require('fs/promises');
const path = require('path');
const router = express.Router();
const DATA_PATH = path.join(__dirname, '../../../data/items.json');
let STATS_CACHE = { value: null, mtime: 0 };

// GET /api/stats
 router.get('/', async (req, res, next) => {
   try {
     const stat = await fs.stat(DATA_PATH);
     if (!STATS_CACHE.value || STATS_CACHE.mtime !== stat.mtimeMs) {
       const raw = await fs.readFile(DATA_PATH, 'utf-8');
       const items = JSON.parse(raw);
       const total = items.length;
       const sum = items.reduce((acc, cur) => acc + (cur.price || 0), 0);
       const averagePrice = total ? +(sum / total).toFixed(2) : 0;
       STATS_CACHE = {
         value: { total, averagePrice },
         mtime: stat.mtimeMs
       };
     }
     res.json(STATS_CACHE.value);
   } catch (err) {
     next(err);
   }
 });

module.exports = router;