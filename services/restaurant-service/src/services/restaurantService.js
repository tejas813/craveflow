const { pool } = require('../config/db');

function createHttpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

async function listRestaurants({ search, cuisine, city, is_open }) {
  const conditions = [];
  const values = [];

  if (search) {
    values.push(`%${search.trim()}%`);
    const idx = values.length;
    conditions.push(`(name ILIKE $${idx} OR cuisine_type ILIKE $${idx} OR description ILIKE $${idx})`);
  }
  if (cuisine && cuisine !== 'All') {
    values.push(cuisine.trim());
    conditions.push(`LOWER(cuisine_type) = LOWER($${values.length})`);
  }
  if (city) {
    values.push(city.trim());
    conditions.push(`LOWER(city) = LOWER($${values.length})`);
  }
  if (is_open !== undefined) {
    values.push(is_open === 'true' || is_open === true);
    conditions.push(`is_open = $${values.length}`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const result = await pool.query(
    `SELECT * FROM restaurants ${whereClause} ORDER BY rating DESC, id ASC`,
    values
  );
  return result.rows;
}

async function getPopularDishes() {
  const result = await pool.query(
    `SELECT f.*, r.name AS restaurant_name, r.delivery_time_mins, c.name AS category_name
     FROM food_items f
     JOIN restaurants r ON f.restaurant_id = r.id
     LEFT JOIN categories c ON f.category_id = c.id
     WHERE f.is_available = TRUE AND f.is_popular = TRUE
     ORDER BY f.id ASC
     LIMIT 12`
  );
  return result.rows;
}

async function searchFoodItems({ q, veg, category }) {
  const conditions = ['f.is_available = TRUE'];
  const values = [];

  if (q) {
    values.push(`%${q.trim()}%`);
    const idx = values.length;
    conditions.push(`(f.name ILIKE $${idx} OR f.description ILIKE $${idx} OR r.name ILIKE $${idx})`);
  }
  if (veg === 'true') {
    conditions.push('f.is_vegetarian = TRUE');
  }
  if (category) {
    values.push(`%${category.trim()}%`);
    conditions.push(`c.name ILIKE $${values.length}`);
  }

  const result = await pool.query(
    `SELECT f.*, r.name AS restaurant_name, r.delivery_time_mins, c.name AS category_name
     FROM food_items f
     JOIN restaurants r ON f.restaurant_id = r.id
     LEFT JOIN categories c ON f.category_id = c.id
     WHERE ${conditions.join(' AND ')}
     ORDER BY f.is_popular DESC, f.id ASC`,
    values
  );
  return result.rows;
}

async function getRestaurantById(restaurantId) {
  const restRes = await pool.query('SELECT * FROM restaurants WHERE id = $1', [restaurantId]);
  if (restRes.rows.length === 0) {
    throw createHttpError(404, 'Restaurant not found');
  }

  const catRes = await pool.query(
    'SELECT * FROM categories WHERE restaurant_id = $1 ORDER BY sort_order ASC, id ASC',
    [restaurantId]
  );

  const menuRes = await pool.query(
    `SELECT f.*, c.name AS category_name
     FROM food_items f
     LEFT JOIN categories c ON f.category_id = c.id
     WHERE f.restaurant_id = $1
     ORDER BY f.is_popular DESC, f.id ASC`,
    [restaurantId]
  );

  return {
    restaurant: restRes.rows[0],
    categories: catRes.rows,
    menu: menuRes.rows,
  };
}

async function getRestaurantsByOwner(ownerUserId, role) {
  if (role === 'devops_admin') {
    const all = await pool.query('SELECT * FROM restaurants ORDER BY id ASC');
    return all.rows;
  }
  const res = await pool.query('SELECT * FROM restaurants WHERE owner_user_id = $1 ORDER BY id ASC', [ownerUserId]);
  return res.rows;
}

async function createRestaurant(ownerUserId, payload) {
  const { name, description, cuisine_type, address, city, phone, image_url, delivery_time_mins, min_order_amount } = payload;
  if (!name || !cuisine_type || !address || !city || !phone) {
    throw createHttpError(400, 'Name, cuisine type, address, city, and phone are required');
  }

  const defaultImage = 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80';
  const result = await pool.query(
    `INSERT INTO restaurants (owner_user_id, name, description, cuisine_type, address, city, phone, image_url, delivery_time_mins, min_order_amount)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
     RETURNING *`,
    [
      ownerUserId,
      name.trim(),
      (description || '').trim(),
      cuisine_type.trim(),
      address.trim(),
      city.trim(),
      phone.trim(),
      image_url || defaultImage,
      Number(delivery_time_mins || 30),
      Number(min_order_amount || 0),
    ]
  );
  return result.rows[0];
}

async function updateRestaurant(restaurantId, payload) {
  const { name, description, cuisine_type, address, city, phone, image_url, delivery_time_mins, min_order_amount, is_open } = payload;
  const existing = await pool.query('SELECT * FROM restaurants WHERE id = $1', [restaurantId]);
  if (existing.rows.length === 0) {
    throw createHttpError(404, 'Restaurant not found');
  }
  const cur = existing.rows[0];

  const result = await pool.query(
    `UPDATE restaurants
     SET name = $1, description = $2, cuisine_type = $3, address = $4, city = $5,
         phone = $6, image_url = $7, delivery_time_mins = $8, min_order_amount = $9,
         is_open = $10, updated_at = NOW()
     WHERE id = $11
     RETURNING *`,
    [
      name ?? cur.name,
      description ?? cur.description,
      cuisine_type ?? cur.cuisine_type,
      address ?? cur.address,
      city ?? cur.city,
      phone ?? cur.phone,
      image_url ?? cur.image_url,
      delivery_time_mins ?? cur.delivery_time_mins,
      min_order_amount ?? cur.min_order_amount,
      is_open !== undefined ? Boolean(is_open) : cur.is_open,
      restaurantId,
    ]
  );
  return result.rows[0];
}

async function getCategories(restaurantId) {
  const res = await pool.query(
    'SELECT * FROM categories WHERE restaurant_id = $1 ORDER BY sort_order ASC, id ASC',
    [restaurantId]
  );
  return res.rows;
}

async function createCategory(restaurantId, { name, description, sort_order }) {
  if (!name || name.trim().length < 2) {
    throw createHttpError(400, 'Category name is required');
  }
  const res = await pool.query(
    `INSERT INTO categories (restaurant_id, name, description, sort_order)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [restaurantId, name.trim(), (description || '').trim(), Number(sort_order || 0)]
  );
  return res.rows[0];
}

async function deleteCategory(categoryId) {
  const res = await pool.query('DELETE FROM categories WHERE id = $1 RETURNING id', [categoryId]);
  if (res.rows.length === 0) {
    throw createHttpError(404, 'Category not found');
  }
  return { deleted: true, id: Number(categoryId) };
}

async function createFoodItem(restaurantId, payload) {
  const { category_id, name, description, price, image_url, is_vegetarian, is_available, is_popular } = payload;
  if (!name || !price || Number(price) <= 0) {
    throw createHttpError(400, 'Food item name and positive price are required');
  }
  const defaultImg = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80';
  const res = await pool.query(
    `INSERT INTO food_items (restaurant_id, category_id, name, description, price, image_url, is_vegetarian, is_available, is_popular)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING *`,
    [
      restaurantId,
      category_id || null,
      name.trim(),
      (description || '').trim(),
      Number(price),
      image_url || defaultImg,
      Boolean(is_vegetarian),
      is_available !== undefined ? Boolean(is_available) : true,
      Boolean(is_popular),
    ]
  );
  return res.rows[0];
}

async function updateFoodItem(itemId, payload) {
  const existing = await pool.query('SELECT * FROM food_items WHERE id = $1', [itemId]);
  if (existing.rows.length === 0) {
    throw createHttpError(404, 'Food item not found');
  }
  const cur = existing.rows[0];
  const res = await pool.query(
    `UPDATE food_items
     SET category_id = $1, name = $2, description = $3, price = $4, image_url = $5,
         is_vegetarian = $6, is_available = $7, is_popular = $8, updated_at = NOW()
     WHERE id = $9
     RETURNING *`,
    [
      payload.category_id !== undefined ? payload.category_id : cur.category_id,
      payload.name ?? cur.name,
      payload.description ?? cur.description,
      payload.price !== undefined ? Number(payload.price) : cur.price,
      payload.image_url ?? cur.image_url,
      payload.is_vegetarian !== undefined ? Boolean(payload.is_vegetarian) : cur.is_vegetarian,
      payload.is_available !== undefined ? Boolean(payload.is_available) : cur.is_available,
      payload.is_popular !== undefined ? Boolean(payload.is_popular) : cur.is_popular,
      itemId,
    ]
  );
  return res.rows[0];
}

async function deleteFoodItem(itemId) {
  const res = await pool.query('DELETE FROM food_items WHERE id = $1 RETURNING id', [itemId]);
  if (res.rows.length === 0) {
    throw createHttpError(404, 'Food item not found');
  }
  return { deleted: true, id: Number(itemId) };
}

module.exports = {
  listRestaurants,
  getPopularDishes,
  searchFoodItems,
  getRestaurantById,
  getRestaurantsByOwner,
  createRestaurant,
  updateRestaurant,
  getCategories,
  createCategory,
  deleteCategory,
  createFoodItem,
  updateFoodItem,
  deleteFoodItem,
};
