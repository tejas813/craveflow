const express = require('express');
const controller = require('../controllers/restaurantController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

router.get('/', controller.list);
router.get('/popular-dishes', controller.popularDishes);
router.get('/search-food', controller.searchFood);
router.get('/admin/my-restaurants', authenticateToken, authorizeRoles('restaurant_admin', 'devops_admin'), controller.myRestaurants);

router.get('/:id', controller.getOne);
router.post('/', authenticateToken, authorizeRoles('restaurant_admin', 'devops_admin'), controller.create);
router.put('/:id', authenticateToken, authorizeRoles('restaurant_admin', 'devops_admin'), controller.update);

router.get('/:id/categories', controller.listCategories);
router.post('/:id/categories', authenticateToken, authorizeRoles('restaurant_admin', 'devops_admin'), controller.addCategory);
router.delete('/categories/:categoryId', authenticateToken, authorizeRoles('restaurant_admin', 'devops_admin'), controller.removeCategory);

router.post('/:id/menu', authenticateToken, authorizeRoles('restaurant_admin', 'devops_admin'), controller.addFoodItem);
router.put('/menu/:itemId', authenticateToken, authorizeRoles('restaurant_admin', 'devops_admin'), controller.editFoodItem);
router.delete('/menu/:itemId', authenticateToken, authorizeRoles('restaurant_admin', 'devops_admin'), controller.removeFoodItem);

module.exports = router;
