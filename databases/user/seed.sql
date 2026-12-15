-- Seed Demo Users (Password for all demo accounts: Password@123)
-- Note: user-service also ensures these demo accounts exist on startup with a live bcryptjs hash.
INSERT INTO users (id, full_name, email, phone, password_hash, role) VALUES
(1, 'Aarav Sharma', 'customer@craveflow.com', '+91-9876543210', '$2a$10$7EqJtq98hPqEX7fNZaFWoOhi5L1e6X5jM5G5l4r9O5Q6y9E2K8aG2', 'customer'),
(2, 'Chef Vikram Mehta', 'admin@spicegarden.com', '+91-9876543211', '$2a$10$7EqJtq98hPqEX7fNZaFWoOhi5L1e6X5jM5G5l4r9O5Q6y9E2K8aG2', 'restaurant_admin'),
(3, 'Rahul Verma', 'delivery@craveflow.com', '+91-9876543220', '$2a$10$7EqJtq98hPqEX7fNZaFWoOhi5L1e6X5jM5G5l4r9O5Q6y9E2K8aG2', 'delivery_partner'),
(4, 'DevOps Administrator', 'devops@craveflow.com', '+91-9876543299', '$2a$10$7EqJtq98hPqEX7fNZaFWoOhi5L1e6X5jM5G5l4r9O5Q6y9E2K8aG2', 'devops_admin')
ON CONFLICT (id) DO NOTHING;

SELECT setval('users_id_seq', COALESCE((SELECT MAX(id) FROM users), 1));

INSERT INTO addresses (id, user_id, label, street, city, state, postal_code, is_default) VALUES
(1, 1, 'Home', '101 Palm Grove Apartments, Koramangala', 'Bengaluru', 'Karnataka', '560034', TRUE),
(2, 1, 'Office', '88 Tech Park Road, Whitefield', 'Bengaluru', 'Karnataka', '560066', FALSE)
ON CONFLICT (id) DO NOTHING;

SELECT setval('addresses_id_seq', COALESCE((SELECT MAX(id) FROM addresses), 1));
