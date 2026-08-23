const express = require('express');
const router = express.Router();
const {
  addStock,
  updateStock,
  deleteStock,
  getAllUsers,
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');

// every route here requires a valid JWT AND role === 'admin'
router.use(protect, adminOnly);

router.post('/stocks', addStock);
router.put('/stocks/:id', updateStock);
router.delete('/stocks/:id', deleteStock);
router.get('/users', getAllUsers);

module.exports = router;
