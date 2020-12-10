#!/bin/sh

echo "Waiting for database @ $DB_HOST:1433..."

while ! nc -z $DB_HOST 1433; do
    sleep 0.1
done

echo "Database started"

if [ "$RUN_SETUP_DJANGO" = "true" ]; then 
    # Apply migrations
    python manage.py migrate

    # Fix org data division fields
    # - Electronic Defense Solutions -> Defensive Solutions
    # - Commercial Solutions -> Geospatial
    # - IPSA -> Geospatial
    python manage.py runscript score_calculator.scripts.fix_org_data
    # Store fields from PMEO into Tiering
    # - Contract Manager
    # - Program Manager
    # - Finance Manager
    python manage.py runscript score_calculator.scripts.tiering_populate_from_pmeo
    python manage.py runscript score_calculator.scripts.recalculate_all

    env | tee -a /etc/environment > /dev/null
    crontab /etc/cron.d/pim_ingest.cron
    service cron start

fi

exec "$@"
