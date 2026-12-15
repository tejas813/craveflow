const express = require('express');
const controller = require('../controllers/paymentController');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.post('/process', authenticateToken, controller.process);
router.post('/verify', authenticateToken, controller.verify);
router.get('/history', authenticateToken, controller.history);
router.get('/order/:orderId', authenticateToken, controller.getByOrder);

module.exports = router;
