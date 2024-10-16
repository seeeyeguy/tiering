# Tiering

## What _IS_ Tiering?

Tiering is an effort owned by Russell Flamm which attempts to tier (on a scale of 1-4) new efforts (Programs & IR&Ds) within the company. In short, a lower tier (i.e. 1 or 2) indicates the effort should recieve more oversight and assistance (because a lot of money is riding on it, the tools & technologies are new to the company or some other form of high risk), and a lower tier (3 or 4) indicates the effort is safer and likely doesn't need as much oversight/assistance.

**Note:** Being a high (or low) tier isn't inherently good or bad. Both have benefits as well as drawbacks, all of which is intended to help ensure all efforts have the required resources to succeed.

This repo contains the source code for the Tiering web-app, essentially a small questionairre about an effort which calculates the suggested tier based off a formula, and provides some admin capability to override that tiering, see changes made over time and more.

Architecture/tools is as follows:

-   Technologies
    -   Database flavor: Microsoft SQL Server
    -   API Server: Python, Django, various Python libraries
        -   Django Reversion (https://django-reversion.readthedocs.io/en/stable/) is used to handle change-tracking (a core feature of the Tiering application).
            -   **Note:** We (devs) must ensure that all model editing makes appropriate use of Reversion to ensure change-tracking coverage.
    -   Website: React.js, various JS libraries
-   Architecture
    -   `API`, `Web` (and `DB` when in dev mode) are docker containers within one Docker Network to make communication simple.
    -   Database table creation/management is handled/abstracted away by Django and its Models framework.
    -   In Prod mode the Database is an external EIT-Managed DB which `API` connects to.
    -   In Prod we also introduce `GUnicorn` and `nginx` to increase scalability.

Tiering (and other PMO efforts) also make use of the repo PMO-Common for several React Components, visible here: https://lnsvr0329.gcsd.harris.com:8443/bitbucket/projects/DSA/repos/pmo-common/browse. Please feel free to explore that repo and make pull requests to it should a change make sense at that level (though be aware that as changes to PMO-Common affect multiple apps we need to be cautious about those changes).

We have also configured TeamCity as follows:

-   All branches will trigger a run of all React/Linter/Python test cases within TeamCity. Within a few minutes of pushing to a branch you should be able to see if the tests passed or failed in the Bitbucket Commit browser (in the website). Likewise, PRs will be tagged with test status (pass/fail/still running).
-   Any updates to `dev` will trigger a rebuild of the site hosted at https://uspby1lnhdped04.gcsd.harris.com:52500/score-calculator
    -   This version of the site is a `fake-prod` which is actually much closer to `prod` than it is to `dev` (main difference being a local DB rather than the real prod DB). We did things this way largely due to TeamCity limitations, but this strategy also helps us detect potential prod-specific issues before actually updating `prod`.
    -   At some point in the future we will (likely) do the same with pushes to Master and Prod.

## Contributing

When contributing to Tiering, please adhere to the following guidelines:

-   Start from an up-to-date copy of `dev` (or integration branch if story specifies)
    -   Hotfixes should start from `master` and then merge back to master. (Later, also apply the fix to `dev` branch.)
-   Make your changes on your own local development instance of the Tiering application
-   If possible/applicable, add or modify any automated tests to account for changes in behavior which your story introduces.
-   Check for Linter/Formatter warnings/errors and fix those best as you can. Sometimes our formatters and linters disagree, in that case disable the linter for that line/block of code.
-   **Verify your changes haven't broken anything to the best of your ability.**
-   Consider verifying that your changes are safe by performing a full rebuild/relaunch of your development containers. TeamCity will also do this for you in order to run tests.
-   Create a Pull Request. Include the following information in the description:
    -   What is this PR intended to accomplish/why does it exist?
    -   Brief summary of changes
    -   Summary of any concerns or notes for the future you have about these changes/things you saw/touched while working them.
    -   A demo link (unless your change is un-demo-able, like just editing the README), if only so others can poke at your changes and ensure the application still functions as intended.
-   Respond to/handle any questions or requests for changes in your PR.
-   Only merge when you have 2 developer approvals and one lead approval.

## Environment Definiton (Required for dev & prod)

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
TIERING_OVERRIDE_PASSWORD=M4N4G3R0NDU7Y
GCS_DW_HOST=158.147.78.86
GCS_DW_USER=PMO_RO
GCS_DW_PASSWORD=${Get from another developer}
USER=<YOUR USER NAME>
UID=<YOUR ID, GET WITH `id `whoami``- its the first number>
GROUP_TIERING_USERS=<some LDAP Group>
GROUP_TIERING_ADMINS=<some LDAP Group>
PMEOMDWH_DATABASE=pmeomdwh
PMEOMDWH_USER=meta_guest
PMEOMDWH_PASSWORD=${Get from another developer}
PMEOMDWH_HOST=158.147.79.24
PMEOMDWH_PORT=5499
FDW_DATABASE=FDW
FDW_USER=SVC_PMEO_TIER
FDW_PASSWORD=${Get from another developer}
FDW_HOST=USROC7ORASDB01P.cs.myharris.net
FDW_PORT=1526
DEV_ENGINEERS=[Comma-separated list of developers working on the project]
RUN_CRM_INGEST=false
CRM_START_DATE=<date to start ingest from, formatted YYYY-MM-DD>
CRM_SECTORS=[Comma-separated list of sectors for which to ingest records]
CRM_DIVISIONS=[Comma-separated list of divisions for which to ingest records]
RF_TIERING_USERS_GROUP=<Rootforest LDAP group for legacy L3 users>
USER_TITLE_KEY=<title key for user OIDC claims used in authenticationBackend.py>
USER_SEGMENT_KEY=<segment key for user OIDC claims used in authenticationBackend.py>
USER_MEMBER_OF_KEY=<member_of key for user OIDC claims used in authenticationBackend.py>
HOST_NAME=<Your machine's HOST_NAME where you are running containers from>
ENV="test"

```

### LDAP Groups that might be useful

#### Harris-hirise: All people on our greater team should be in this

`CN=Harris-hirise,OU=SecurityGroups,OU=USMLB1CH,OU=_Accounts`

#### SAS-pmo: This group governs access to our Windows share for the PMO team

`CN=SAS-pmo,OU=CyberArk,OU=SecurityGroups,OU=USMLB1CH,OU=_Accounts`

#### Tiering-Admins: This is the actual Tiering Admins group which we should use for prod settings

`CN=USPBY1-Tiering-Admins,OU=SecurityGroups,OU=USPBY1CH,OU=_Accounts`

#### Tiering_Users: This is the actual Tiering Users group which we should use for prod settings

`CN=USPBY1-Tiering_Users,OU=SecurityGroups,OU=USPBY1CH,OU=_Accounts`

**Important Note**: Notice I'm leaving off everything after `OU=_Accounts`. This is deliberate since everything after that seems to be in flux with respect to what the unified L3H SSO server reports (sometimes it uses legacy values, sometimes it uses unified L3H values)

Additionally, if developing SSO-features, you need the following additional environment variables defined:

```sh
OIDC_RP_CLIENT_ID=<Talk to Steven or a task lead to determine this value>
OIDC_RP_CLIENT_SECRET=<Talk to Steven or a task lead to determine this value>
OIDC_OP_AUTHORIZATION_ENDPOINT=https://sso.l3harris.com/ofis/
OIDC_OP_TOKEN_ENDPOINT=https://sso.l3harris.com/ofisid/api/access
OIDC_OP_USER_ENDPOINT=https://sso.l3harris.com/ofisid/api/userprofile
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
-   `TIERING_OVERRIDE_PASSWORD`: An override password, can be anything you want. If left blank or excluded, defaults to an empty string.
-   `GCS_DW_HOST`: The absolute IPv4 address of GCS_DWH server. Use this value as shown, do not alter.
-   `GCS_DW_USER`: PMO_RO is the read-only service account used to access GCS Data Warehouse. Use this value as shown, do not alter.
-   `GCS_DW_PASSWORD`: The access password associated with the PMO_RO service account for GCS_DWH. This value rotates periodicially. Acquire the current password from another developer. Do not add this value to the repository.

## Developing for SSO

When doing Sign-On related development, you need to be aware of a few more things:

-   You should edit your `docker-compose.yml` file and set `USE_SIGN_IN=true` under `api`. This will cause the site to actually reach out to the SSO server.
    -   **Don't** commit this change.
-   You may encounter an error sometimes (likely every ~15 minutes) on the web side indicating that your requests were denied due to CORS.
    -   As far as I know this is because the web side is running in `http` mode when running in dev mode (this is because I've as of yet been unable to get `https` working with hot-reloading)
    -   You can fix this by restarting the `web` container.
    -   Running in `fake-prod` mode (use `fake-prod.yml` rather than `docker-compose.yml`) should also fix this, but disables hot-reloading in favor of supporting HTTPS. This might be useful for testing/demoing, however.
-   You **must** set `PORT_API` in your `.env` to one of the following ports, and you **must** set `OIDC_RP_CLIENT_ID` to the corresponding ID:

| Name       | ID               | Port  | Protocol |
| ---------- | ---------------- | ----- | -------- |
| Production | urn:tiering-prod | 40000 | https    |
| Staging    | urn:tiering-dev2 | 45002 | https    |
| Demo       | urn:tiering-demo | 52500 | https    |
| Dev 1      | urn:tiering-dev1 | 45001 | https    |
| Dev 3      | urn:tiering-dev3 | 45003 | https    |

-   Obviously **don't** set it to the Production, Staging, or Demo ports. Coordinate with other Tiering developers to choose an API port which is not already in use.
    -   Also please do not take up one of the other ports on that list for your Web/DB containers.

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

To run jest tests on the web service, which verifies rendering and values of React components, use this command:

```sh
docker-compose exec web npm test
```

Note that the Web application and API application containers mount your local directories and execute their development servers using those local files. Thus, you can edit application files from _outside_ the containers, and the development servers will hot-relaunch whenever you save files. For the most part you should not need to run many commands inside containers.

## Queries & Tables

### Tiering View for Tableau

This command is run manually whenever the schema for Tiering projects changes.

```sql
CREATE OR ALTER VIEW dbo.tiering_all_columns_static_view AS
SELECT [opportunity_id] as [CRM_ID]
    ,[pa_number] as [PA_ID]
    ,[proj_description] as [PROJECT_NAME]
    ,[segment]
    ,[sector]
    ,[division]
    ,[mp] as [MAJOR_PROJECT]
    ,[contracts_manager] as [CONTRACTS_MANAGER]
    ,[contracts_manager_email] as [CONTRACTS_MANAGER_EMAIL]
    ,[bd_manager] AS [BD_MANAGER],
    ,[bd_manager_email] AS [BD_MANAGER_EMAIL],
    ,[program_manager] AS [PROGRAM_MANAGER]
    ,[program_manager_email] AS [PROGRAM_MANAGER_EMAIL]
    ,[finance_manager] AS [FINANCE_MANAGER]
    ,[finance_manager_email] AS [FINANCE_MANAGER_EMAIL]
    ,[contract_value] AS [CONTRACT_VALUE]
    ,[start_date] AS [START_DATE]
    ,[end_date] AS [END_DATE]
    ,[annual_revenue_in_millions] as [ANNUAL_REVENUE]
    ,[rev_score] as [ANNUAL_REVENUE_SCORE]
    ,[annual_oi_annual_gross_margin_in_millions] as [ANNUAL_OPERATING_INCOME]
    ,[oi_score] as [ANNUAL_OPERATING_INCOME_SCORE]
    ,[contract_type] as [CONTRACT_TYPE_TEXT]
    ,[customer] as [CUSTOMER_TEXT]
    ,[schedule] as [SCHEDULE_TEXT]
    ,[technical] as [TECHNICAL_TEXT]
    ,[dependency] as [DEPENDENCY_TEXT]
    ,[sub_k_sc] as [SUB_TEXT]
    ,[mr] as [MR_TEXT]
    ,[strategic] as [STRATEGIC_TEXT]
    ,[l3harris_role] as [L3HARRIS_ROLE_TEXT]
    ,[sole_source] as [SOLE_SOURCE_TEXT]
    ,[direct_sales] as [DS_BP]
    ,[capital_proposal] as [CAPITAL_PROPOSAL]
    ,[impact] as [IMPACT]
    ,[risk] as [RISK]
    ,[combined_score] as [COMBINED_SCORE]
    ,[calculated_tier] as [CALCULATED_TIER]
    ,[proposed_tier] as [PROPOSED_TIER]
    ,[proposed_tier_justification] as  [PROPOSED_TIER_JUSTIFICATION]
    ,[override_tier] as [OVERRIDE_TIER]
    ,[final_tier] as [FINAL_TIER]
    ,[project_type] as [PROJECT_TYPE]
    ,[cost_score] as [IRAD_SCORE]
    ,[is_active] as [IS_ACTIVE]
    ,[last_edited_by] as LAST_EDITED_BY
    ,[last_edited_at] as LAST_EDITED_AT
    , CASE
        WHEN [final_tier] IS NOT NULL THEN 1
        WHEN [final_tier] IS NULL THEN 0
    END AS HAS_BEEN_TIERED
FROM [PME].[dbo].[tiering_projects_all_columns]
GO;
```

**Note**: In the above `CREATE OR ALTER VIEW` statement, `1` is used as a value for `TRUE` and `0` as a value for `FALSE` in the columns `HAS_BEEN_TIERED` and `IS_ACTIVE`.

**Note**: If your story involves working with the RQ scheduler or worker (i.e send_email in notfications.py), you will have to restart your container every time you make changes, so that you can see the effect of your new changes.

### CRM to Tiering Mapping Table

Certain field values in CRM translate to other values specific to Tiering. The mappings from CRM to Tiering value are stored in the `CRMTieringMapping` table and are loaded on start-up from `api/src/tiering/scripts/resources/crm_tiering_mapping.xlsx`.

Each sheet in the Excel file is named after a Tiering field, and each sheet has "CRM Value" and "Tiering UI Value" columns. Each mapping must be unique and cannot include blanks/spaces. To change the mappings, just replace this file with an updated one.

## References

More documentation for Tiering is located on Confluence:

https://confluenceopen01.gs.myharris.net/display/DSA/Tiering

More documentation about the ingest of how CRM data affects data in Tiering
(frontend and backend) is described on the page linked here:

https://confluenceopen01.gs.myharris.net/display/DSA/Tiering+CRM+Data+Handling

The specific nature of CRM fields' connection to Tiering values (including mappings
ingested with this script) is described in the page linked below (link is split over
two lines):

https://confluenceopen01.gs.myharris.net/display/
DSA/External+Data+Source+Mappings+for+Tiering+Application
