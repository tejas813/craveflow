const express = require('express');
const controller = require('../controllers/orderController');
const { authenticateToken, authorizeRoles, verifyInternalOrToken } = require('../middleware/auth');

const router = express.Router();

router.post('/', authenticateToken, controller.create);
router.get('/my-orders', authenticateToken, controller.myOrders);
router.get('/restaurant/:restaurantId', authenticateToken, authorizeRoles('restaurant_admin', 'devops_admin'), controller.restaurantOrders);
router.get('/:id', verifyInternalOrToken, controller.getOne);
router.patch('/:id/status', verifyInternalOrToken, controller.updateStatus);
router.patch('/:id/payment-status', verifyInternalOrToken, controller.updatePayment);
router.post('/:id/cancel', authenticateToken, controller.cancel);

module.exports = router;
