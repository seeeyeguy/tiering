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
    python manage.py loaddata score_calculator/models/fixtures/AsCostRange.json
    python manage.py loaddata score_calculator/models/fixtures/AsOiRange.json
    python manage.py loaddata score_calculator/models/fixtures/AsRevenueRange.json

    python manage.py loaddata score_calculator/models/fixtures/CsCostRange.json
    python manage.py loaddata score_calculator/models/fixtures/CsOiRange.json
    python manage.py loaddata score_calculator/models/fixtures/CsRevenueRange.json

    python manage.py loaddata score_calculator/models/fixtures/ImsCostRange.json
    python manage.py loaddata score_calculator/models/fixtures/ImsOiRange.json
    python manage.py loaddata score_calculator/models/fixtures/ImsRevenueRange.json

    python manage.py loaddata score_calculator/models/fixtures/SasCostRange.json
    python manage.py loaddata score_calculator/models/fixtures/SasOiRange.json
    python manage.py loaddata score_calculator/models/fixtures/SasRevenueRange.json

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

    # Create dummy projects used for automated testing
    python manage.py runscript tiering.scripts.create_update_dummy_projects

    #If not running as root user then execute the command below
    if ! [ $(id -u) = 0 ]; then
        env | sudo tee -a /etc/environment > /dev/null
        crontab /etc/cron.d/tiering_staging.cron
        sudo service cron start
    else
        env | tee -a /etc/environment > /dev/null
        crontab /etc/cron.d/tiering_staging.cron
        service cron start
    fi

fi

exec "$@"
