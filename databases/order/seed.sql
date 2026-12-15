-- Seed Sample Order for Immediate Demo & Order Tracking
INSERT INTO orders (id, user_id, restaurant_id, restaurant_name, customer_name, customer_phone, delivery_address, subtotal, delivery_fee, tax_amount, total_amount, payment_method, payment_status, status, special_instructions)
VALUES
(1, 1, 1, 'Spice Garden Bistro', 'Aarav Sharma', '+91-9876543210', '101 Palm Grove Apartments, Koramangala, Bengaluru 560034', 680.00, 40.00, 34.00, 754.00, 'simulated_card', 'paid', 'out_for_delivery', 'Ring the bell twice')
ON CONFLICT (id) DO NOTHING;

SELECT setval('orders_id_seq', COALESCE((SELECT MAX(id) FROM orders), 1));

INSERT INTO order_items (id, order_id, food_item_id, item_name, unit_price, quantity, line_total)
VALUES
(1, 1, 1, 'Butter Chicken Masala', 340.00, 1, 340.00),
(2, 1, 3, 'Hyderabadi Dum Biryani', 340.00, 1, 340.00)
ON CONFLICT (id) DO NOTHING;

SELECT setval('order_items_id_seq', COALESCE((SELECT MAX(id) FROM order_items), 1));
