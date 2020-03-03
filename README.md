# Tiering

## Environmant Definiton (Required for dev & prod)

Create a `.env` file and define the following variables:

```sh
COMPOSE_PROJECT_NAME="tiering-${YOUR_USER_NAME}"
PORT_API=40110
PORT_WEB=40111
PORT_DB=40112
PYTHONPATH=api/src/
DB_USER=DSA_User_DBO
DB_NAME=PME
DB_PASSWORD=MlskY6893Rshfj6
DB_HOST=USMLB1QDWDB01T
SECRET_KEY=T0PS3CR3TK3Y
```

All values are samples. Please choose correct and/or appropriate values.

#### Guide:

-   `COMPOSE_PROJECT_NAME`: Prefix for Docker Compose to label containers with. If two developers use the same `COMPOSE_PROJECT_NAME` their docker-compose commands will interfere with each other.
-   `PORT_WEB`: Host machine port to forward from to the React Web UI
-   `PORT_API`: Host machine port to forward from to the Django Web UI/REST API
-   `PORT_DB`: (Only used for DEV, for PROD 1433 is assumed) Port for the Database instance.
-   `PYTHONPATH`: Used in DEV to supply VSCode with path to Django modules.
-   `DB_USER`: (Only used in PROD, for DEV "SA" is assumed) Name of user with permission to use `DB_NAME` database.
-   `DB_NAME`: (Only used in PROD, for DEV "master" is assumed) Name of database to use.
-   `DB_PASSWORD`: Password of user matching `DB_USER`.
-   `DB_HOST`: (Only used in PROD, in DEV "database" is assumed) Address of Database host machine.
-   `SECRET_KEY`: Secret key used by the Django application.

## Running in Production

### Launching Containers

We provide `production.yml` as a production-ready Docker Compose configuration. To use the file, use the `-f production.yml` flag as an argument to the `docker-compose` cli.

```sh
docker-compose -f production.yml up -d --build
```

## Running in Development

### Launching Containers

You should use `docker-compose.yml` for development. Use this file to launch the containers like so:

```sh
docker-compose up -d --build
```

### Running commands in containers

Use the command `docker-compose exec` to run commands within containers. The format is as follows:

```sh
docker-compose exec $CONTAINER $COMMAND
```

For instance, you could run a python script in the api container with the following command:

```sh
docker-compose exec api python somepath/myfile.py
```

Or you could start an interactive Bash shell in the web container with the following command:

```sh
docker-compose exec web bash
```

Note that the Web application and API application containers mount your local directories and execute their development servers using those local files. Thus, you can edit application files from _outside_ the containers, and the development servers will hot-relaunch whenever you save files. For the most part you should not need to run many commands inside containers.

## Queries & Tables

### Tiering View for Tableau

```sql
CREATE OR ALTER VIEW dbo.tiering_all_columns_static_view AS
SELECT [opportunity_id] as [CRM_ID]
    ,[pa_number] as [PA_ID]
    ,[proj_description] as [PROJECT_NAME]
    ,[segment]
    ,[sector]
    ,[division]
    ,[mp] as [MAJOR_PROJECT]
    ,[annual_revenue_in_millions] as [ANNUAL_REVENUE]
    ,[fy19_rev_score] as [ANNUAL_REVENUE_SCORE]
    ,[annual_oi_annual_gross_margin_in_millions] as [ANNUAL_OPERATING_INCOME]
    ,[fy19_oi_score] as [ANNUAL_OPERATING_INCOME_SCORE]
    ,[contract_type_hidden] as [CONTRACT_TYPE_SCORE]
    ,[contract_type] as [CONTRACT_TYPE_TEXT]
    ,[customer_hidden] as [CUSTOMER_SCORE]
    ,[customer] as [CUSTOMER_TEXT]
    ,[schedule_hidden] as [SCHEDULE_SCORE]
    ,[schedule] as [SCHEDULE_TEXT]
    ,[technical_hidden] as [TECHNICAL_SCORE]
    ,[technical] as [TECHNICAL_TEXT]
    ,[dependency_hidden] as [DEPENDENCY_SCORE]
    ,[dependency] as [DEPENDENCY_TEXT]
    ,[sub_k_sc_hidden] as [SUB_SCORE]
    ,[sub_k_sc] as [SUB_TEXT]
    ,[mr_hidden] as [MR_SCORE]
    ,[mr] as [MR_TEXT]
    ,[strategic_hidden] as [STRATEGIC_SCORE]
    ,[strategic] as [STRATEGIC_TEXT]
    ,[impact] as [IMPACT]
    ,[risk] as [RISK]
    ,[combined_score] as [COMBINED_SCORE]
    ,[calculated_tier] as [CALCULATED_TIER]
    ,[proposed_tier] as [PROPOSED_TIER]
    ,[proposed_tier_justification] as  [PROPOSED_TIER_JUSTIFICATION]
    ,[override_tier] as [OVERRIDE_TIER]
    ,[final_tier] as [FINAL_TIER]
    ,[project_type] as [PROJECT_TYPE]
    ,[irad_current_fy_cost] as [IRAD_COST]
    ,[fy19_cost_score] as [IRAD_SCORE]
    ,[is_active] as [IS_ACTIVE]
FROM [PME].[dbo].[tiering_projects_all_columns]
GO;
```
