const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();

const dataDir = path.join(__dirname, '../data');

// Make sure data folder exists
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir);
}

// POST: Save drawing to a file
router.post('/', (req, res) => {
  const drawing = req.body;
  const id = Date.now().toString();
  const filePath = path.join(dataDir, `${id}.json`);

  fs.writeFile(filePath, JSON.stringify(drawing, null, 2), err => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Drawing saved!', id });
  });
});

// GET: List all drawings (only metadata)
router.get('/', (req, res) => {
  fs.readdir(dataDir, (err, files) => {
    if (err) return res.status(500).json({ error: err.message });

    const drawings = files.map(file => {
      const id = path.basename(file, '.json');
      return { id, title: `Drawing ${id}` };
    });

    res.json(drawings);
  });
});

// GET: Retrieve specific drawing by ID
router.get('/:id', (req, res) => {
  const filePath = path.join(dataDir, `${req.params.id}.json`);
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: 'Drawing not found' });
  }

  fs.readFile(filePath, 'utf-8', (err, data) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(JSON.parse(data));
  });
});

module.exports = router;
