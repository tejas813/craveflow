-- Seed Restaurants, Categories, and Food Items
INSERT INTO restaurants (id, owner_user_id, name, description, cuisine_type, address, city, phone, image_url, rating, delivery_time_mins, min_order_amount, is_open)
VALUES
(1, 2, 'Spice Garden Bistro', 'Authentic North Indian curries, tandoori grills, and artisan biryanis crafted with fresh spices.', 'North Indian', '42 MG Road, Indiranagar', 'Bengaluru', '+91-9876543211', 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80', 4.7, 28, 150.00, TRUE),
(2, 2, 'Napoli Woodfire Pizza', 'Neapolitan sourdough pizzas baked in a 450C wood-fired oven with imported San Marzano tomatoes.', 'Italian', '18 Church Street', 'Bengaluru', '+91-9876543212', 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80', 4.6, 32, 200.00, TRUE),
(3, 2, 'Sakura Sushi & Ramen', 'Hand-rolled sushi, slow-simmered tonkotsu ramen, and crispy tempura platters.', 'Japanese', '77 Koramangala 4th Block', 'Bengaluru', '+91-9876543213', 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=800&q=80', 4.8, 35, 250.00, TRUE),
(4, 2, 'Urban Burger House', 'Smashed double-patty gourmet burgers, loaded truffle fries, and thick craft shakes.', 'American', '12 HSR Layout Sector 2', 'Bengaluru', '+91-9876543214', 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80', 4.5, 22, 120.00, TRUE)
ON CONFLICT (id) DO NOTHING;

SELECT setval('restaurants_id_seq', COALESCE((SELECT MAX(id) FROM restaurants), 1));

INSERT INTO categories (id, restaurant_id, name, description, sort_order) VALUES
(1, 1, 'Signature Curries', 'Rich slow-cooked gravies', 1),
(2, 1, 'Biryani & Rice', 'Fragrant basmati rice specialties', 2),
(3, 1, 'Tandoor & Breads', 'Freshly baked naan and kebabs', 3),
(4, 2, 'Woodfire Pizzas', '12-inch sourdough classics', 1),
(5, 2, 'Pastas & Sides', 'Handmade pasta and garlic bread', 2),
(6, 3, 'Sushi Rolls', 'Fresh maki and nigiri', 1),
(7, 3, 'Ramen Bowls', 'Rich broths and noodles', 2),
(8, 4, 'Gourmet Burgers', 'Brioche bun smash burgers', 1),
(9, 4, 'Fries & Shakes', 'Crispy sides and shakes', 2)
ON CONFLICT (id) DO NOTHING;

SELECT setval('categories_id_seq', COALESCE((SELECT MAX(id) FROM categories), 1));

INSERT INTO food_items (id, restaurant_id, category_id, name, description, price, image_url, is_vegetarian, is_available, is_popular) VALUES
(1, 1, 1, 'Butter Chicken Masala', 'Char-grilled chicken tikka simmered in velvety tomato-cashew butter gravy.', 340.00, 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=800&q=80', FALSE, TRUE, TRUE),
(2, 1, 1, 'Paneer Tikka Lababdar', 'Cottage cheese cubes roasted in tandoor and tossed in spiced onion-tomato sauce.', 290.00, 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=800&q=80', TRUE, TRUE, TRUE),
(3, 1, 2, 'Hyderabadi Dum Biryani', 'Aged basmati rice layered with saffron, caramelized onions, and spiced chicken.', 360.00, 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80', FALSE, TRUE, TRUE),
(4, 1, 3, 'Garlic Butter Naan', 'Soft leavened flatbread brushed with roasted garlic and coriander butter.', 65.00, 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80', TRUE, TRUE, FALSE),
(5, 2, 4, 'Margherita Classica', 'San Marzano tomato sauce, fior di latte mozzarella, fresh basil, extra virgin olive oil.', 399.00, 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=800&q=80', TRUE, TRUE, TRUE),
(6, 2, 4, 'Pepperoni Diavola', 'Crispy cupped pepperoni, mozzarella, chili honey drizzle, oregano.', 499.00, 'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=800&q=80', FALSE, TRUE, TRUE),
(7, 2, 5, 'Truffle Mushroom Penne', 'Creamy parmesan sauce with roasted wild mushrooms and white truffle oil.', 379.00, 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=800&q=80', TRUE, TRUE, FALSE),
(8, 3, 6, 'Salmon Avocado Roll (8 pcs)', 'Norwegian salmon, creamy avocado, sushi rice, and toasted sesame.', 520.00, 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?auto=format&fit=crop&w=800&q=80', FALSE, TRUE, TRUE),
(9, 3, 7, 'Spicy Miso Ramen', 'Rich miso broth, springy wheat noodles, soft-boiled egg, scallions, and nori.', 440.00, 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80', TRUE, TRUE, TRUE),
(10, 4, 8, 'Classic Double Smash Burger', 'Double seared patties, aged cheddar, house burger sauce, pickles on toasted brioche.', 320.00, 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80', FALSE, TRUE, TRUE),
(11, 4, 8, 'Crispy Paneer Peri-Peri Burger', 'Spiced crispy paneer patty, jalapeno slaw, chipotle mayo on brioche.', 270.00, 'https://images.unsplash.com/photo-1520072959219-c595dc870360?auto=format&fit=crop&w=800&q=80', TRUE, TRUE, FALSE),
(12, 4, 9, 'Truffle Parmesan Fries', 'Double-fried shoestring potatoes tossed in truffle oil and aged parmesan.', 180.00, 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=800&q=80', TRUE, TRUE, TRUE)
ON CONFLICT (id) DO NOTHING;

SELECT setval('food_items_id_seq', COALESCE((SELECT MAX(id) FROM food_items), 1));
