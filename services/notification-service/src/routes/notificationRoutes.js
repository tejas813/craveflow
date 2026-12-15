const express = require('express');
const controller = require('../controllers/notificationController');
const { authenticateToken, verifyInternalOrToken } = require('../middleware/auth');

const router = express.Router();

router.post('/', verifyInternalOrToken, controller.create);
router.get('/my', authenticateToken, controller.listMine);
router.patch('/:id/read', authenticateToken, controller.markRead);

module.exports = router;
