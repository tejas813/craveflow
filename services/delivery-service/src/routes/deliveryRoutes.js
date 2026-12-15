const express = require('express');
const controller = require('../controllers/deliveryController');
const { authenticateToken, authorizeRoles, verifyInternalOrAdmin } = require('../middleware/auth');

const router = express.Router();

router.post('/assign', verifyInternalOrAdmin, controller.assign);
router.get('/order/:orderId', authenticateToken, controller.getByOrder);
router.get('/partner/my-deliveries', authenticateToken, authorizeRoles('delivery_partner', 'devops_admin'), controller.myDeliveries);
router.patch('/:id/status', authenticateToken, authorizeRoles('delivery_partner', 'devops_admin'), controller.updateStatus);

module.exports = router;
