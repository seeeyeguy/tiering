#!/bin/sh

echo "Waiting for database @ database:1433..."

while ! nc -z database 1433; do
    sleep 0.1
done

echo "Database started"

if [ "$RUN_SETUP_DJANGO" = "true" ]; then 
# Apply migrations, load data from fixtures
    python manage.py migrate

    # Every fixture needs to be loaded individually. 
    # Unfortunately wildcards don't work here.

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

    python manage.py loaddata score_calculator/models/fixtures/ProjectTable.json
    python manage.py loaddata score_calculator/models/fixtures/SummaryHelper.json
    python manage.py loaddata score_calculator/models/fixtures/ProposalSummaryHelper.json

    python manage.py loaddata tiering/models/fixtures/EmailLog.json
    python manage.py loaddata tiering/models/fixtures/EmailSettingsInitialData.json
    
    python manage.py loaddata tiering/models/fixtures/PIMIngestFiltersInitialData.json
    python manage.py loaddata tiering/models/fixtures/UsePIMIngestFiltersInitialData.json
    
    python manage.py loaddata tiering/models/fixtures/EnterpriseTieringData.json
    python manage.py loaddata tiering/models/fixtures/EnterprisePAMappingData.json

    python manage.py loaddata tiering/models/fixtures/PMEOMDTieringMapping.json
    python manage.py loaddata tiering/models/fixtures/OrgDataDropdownOptionsInitial.json


    # Mark programs without PA inactive
    python manage.py runscript score_calculator.scripts.mark_without_pa_inactive

    python manage.py createinitialrevisions
    python manage.py runscript score_calculator.scripts.set_initial_created_to_past
    # Fix org data division fields
    # - Electronic Defense Solutions -> Defensive Solutions
    # - Commercial Solutions -> Geospatial
    # - IPSA -> Geospatial
    python manage.py runscript score_calculator.scripts.fix_org_data

    # Load CRM-to-Tiering value mappings
    python manage.py runscript tiering.scripts.load_crm_tiering_mappings

    # If not running as root user then execute the command below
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
