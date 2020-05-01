#!/bin/sh

echo "Waiting for database @ database:1433..."

while ! nc -z database 1433; do
    sleep 0.1
done

echo "Database started"

# Apply migrations, data will be loaded by tests
python manage.py migrate

# run tests
pytest

exec "$@"
