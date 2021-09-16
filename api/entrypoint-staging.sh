#!/bin/sh

echo "Waiting for database @ $DB_HOST:1433..."

while ! nc -z $DB_HOST 1433; do
    sleep 0.1
done

echo "Database started"

if [ "$RUN_SETUP_DJANGO" = "true" ]; then

    # Apply migrations
    python manage.py migrate

    # Install Tiering Fixtures
    python manage.py loaddata score_calculator/models/fixtures/ProposalSummaryHelper.json
    python manage.py loaddata score_calculator/models/fixtures/SummaryHelper.json
    
    # Fix org data division fields
    # - Electronic Defense Solutions -> Defensive Solutions
    # - Commercial Solutions -> Geospatial
    # - IPSA -> Geospatial
    python manage.py runscript score_calculator.scripts.fix_org_data
    python manage.py runscript score_calculator.scripts.recalculate_all
    python manage.py runscript score_calculator.cron.recalculate_complete_export &
    python manage.py runscript score_calculator.scripts.remove_duplicate_ingests

    # Load CRM-to-Tiering value mappings
    python manage.py runscript tiering.scripts.load_crm_tiering_mappings

    # Create/Update the Tableau Tiering database view
    python manage.py runscript score_calculator.sql.tableau_view_sql_script

    #If not running as root user then execute the command below
    if ! [ $(id -u) = 0 ]; then
        env | sudo tee -a /etc/environment > /dev/null
        crontab /etc/cron.d/pim_ingest.cron
        sudo service cron start
    else
        env | tee -a /etc/environment > /dev/null
        crontab /etc/cron.d/pim_ingest.cron
        service cron start
    fi

fi

exec "$@"
