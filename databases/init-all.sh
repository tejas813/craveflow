#!/bin/bash
set -e

echo "Initializing microservice databases..."

for db in user_service_db restaurant_service_db order_service_db payment_service_db delivery_service_db notification_service_db; do
  echo "Creating database: $db"
  psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<-EOSQL
    SELECT 'CREATE DATABASE $db' WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = '$db')\gexec
EOSQL
done

echo "Applying schemas and seed data..."
psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "user_service_db" -f /schemas/user/init.sql
if [ -f /schemas/user/seed.sql ]; then
  psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "user_service_db" -f /schemas/user/seed.sql
fi

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "restaurant_service_db" -f /schemas/restaurant/init.sql
if [ -f /schemas/restaurant/seed.sql ]; then
  psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "restaurant_service_db" -f /schemas/restaurant/seed.sql
fi

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "order_service_db" -f /schemas/order/init.sql
if [ -f /schemas/order/seed.sql ]; then
  psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "order_service_db" -f /schemas/order/seed.sql
fi

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "payment_service_db" -f /schemas/payment/init.sql

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "delivery_service_db" -f /schemas/delivery/init.sql
if [ -f /schemas/delivery/seed.sql ]; then
  psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "delivery_service_db" -f /schemas/delivery/seed.sql
fi

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "notification_service_db" -f /schemas/notification/init.sql

echo "All microservice databases initialized successfully."
