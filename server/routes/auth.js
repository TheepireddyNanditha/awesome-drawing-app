const express = require('express');
const router = express.Router();

// Example placeholder route
router.post('/register', (req, res) => {
  res.json({ message: 'User registered!' });
});

module.exports = router;
