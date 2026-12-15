const restaurantService = require('../services/restaurantService');

async function list(req, res, next) {
  try {
    const restaurants = await restaurantService.listRestaurants(req.query);
    res.json({ restaurants });
  } catch (err) {
    next(err);
  }
}

async function popularDishes(req, res, next) {
  try {
    const items = await restaurantService.getPopularDishes();
    res.json({ items });
  } catch (err) {
    next(err);
  }
}

async function searchFood(req, res, next) {
  try {
    const items = await restaurantService.searchFoodItems(req.query);
    res.json({ items });
  } catch (err) {
    next(err);
  }
}

async function getOne(req, res, next) {
  try {
    const data = await restaurantService.getRestaurantById(req.params.id);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

async function myRestaurants(req, res, next) {
  try {
    const restaurants = await restaurantService.getRestaurantsByOwner(req.user.id, req.user.role);
    res.json({ restaurants });
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const restaurant = await restaurantService.createRestaurant(req.user.id, req.body);
    res.status(201).json({ restaurant });
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const restaurant = await restaurantService.updateRestaurant(req.params.id, req.body);
    res.json({ restaurant });
  } catch (err) {
    next(err);
  }
}

async function listCategories(req, res, next) {
  try {
    const categories = await restaurantService.getCategories(req.params.id);
    res.json({ categories });
  } catch (err) {
    next(err);
  }
}

async function addCategory(req, res, next) {
  try {
    const category = await restaurantService.createCategory(req.params.id, req.body);
    res.status(201).json({ category });
  } catch (err) {
    next(err);
  }
}

async function removeCategory(req, res, next) {
  try {
    const result = await restaurantService.deleteCategory(req.params.categoryId);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function addFoodItem(req, res, next) {
  try {
    const item = await restaurantService.createFoodItem(req.params.id, req.body);
    res.status(201).json({ item });
  } catch (err) {
    next(err);
  }
}

async function editFoodItem(req, res, next) {
  try {
    const item = await restaurantService.updateFoodItem(req.params.itemId, req.body);
    res.json({ item });
  } catch (err) {
    next(err);
  }
}

async function removeFoodItem(req, res, next) {
  try {
    const result = await restaurantService.deleteFoodItem(req.params.itemId);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  list,
  popularDishes,
  searchFood,
  getOne,
  myRestaurants,
  create,
  update,
  listCategories,
  addCategory,
  removeCategory,
  addFoodItem,
  editFoodItem,
  removeFoodItem,
};
