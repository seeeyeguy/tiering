#!/bin/sh

echo "Waiting for database @ $DB_HOST:1433..."

while ! nc -z $DB_HOST 1433; do
    sleep 0.1
done

echo "Database started"

# Apply migrations
python manage.py migrate

exec "$@"
