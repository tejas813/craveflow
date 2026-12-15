const express = require('express');
const userController = require('../controllers/userController');
const { authenticateToken, verifyInternalKey } = require('../middleware/auth');

const router = express.Router();

router.post('/register', userController.register);
router.post('/login', userController.login);

router.get('/profile', authenticateToken, userController.getProfile);
router.put('/profile', authenticateToken, userController.updateProfile);

router.get('/addresses', authenticateToken, userController.listAddresses);
router.post('/addresses', authenticateToken, userController.createAddress);
router.delete('/addresses/:id', authenticateToken, userController.removeAddress);

router.get('/internal/:id', verifyInternalKey, userController.getInternalUser);

module.exports = router;
