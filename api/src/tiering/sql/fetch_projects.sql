-- Fetch all projects from BA_CONTRACT_ORG_MASTER
-- Source: FDW
/* Commented-out column names are kept for
 reference and will be updated as needed. */
SELECT p.PROJECT_ID,
    p.PROGRAM_NAME,
    -- p.PROGRAM_TIER,
    -- p.PURSUIT_FLAG,
    -- p.BAPL,
    p.SEGMENT,
    p.SECTOR,
    p.DIVISION,
    -- p.BU_GL,
    p.BUSINESS,
    -- p.HERITAGE,
    p.CONTRACT_TYPE,
    -- p.BA_RG,
    -- p.LEGAL_ENTITY,
    -- p.BUSINESS_CATEGORY,
    -- p.PWIN,
    p.MAJOR_PROJECT,
    p.CV,
    -- p.PFA_LEAD,
    -- p.PM_LEAD,
    p.ACTIVEINACTIVE,
    p.PS_START_DATE,
    p.PS_END_DATE,
    -- p.ULT_CUSTOMER,
    -- p.DIR_CUSTOMER,
    -- p.BUS_ARRANGEMENT,
    -- p.ULTIMATE_CONTRACT_ID,
    -- p.SOURCE,
    -- p.SOURCE_LOAD_TIME,
    -- p.LOAD_TIME
    p.PS_CONTRACT_NUMBER,
    MAX(
        CASE
            WHEN t.ROLE = 'PGM' THEN t.NAME
        END
    ) AS program_manager,
    MAX(
        CASE
            WHEN t.ROLE = 'PGM' THEN e.EMAIL_ADDRESS
        END
    ) AS program_manager_email,
    MAX(
        CASE
            WHEN t.ROLE = 'PFA' THEN t.NAME
        END
    ) AS finance_manager,
    MAX(
        CASE
            WHEN t.ROLE = 'PFA' THEN e.EMAIL_ADDRESS
        END
    ) AS finance_manager_email,
    MAX(
        CASE
            WHEN t.ROLE = 'CTM' THEN t.NAME
        END
    ) AS contracts_manager,
    MAX(
        CASE
            WHEN t.ROLE = 'CTM' THEN e.EMAIL_ADDRESS
        END
    ) AS contracts_manager_email
FROM BUSANA.BA_CONTRACT_ORG_MASTER p
    LEFT JOIN BUSANA.PROGRAM_TEAM_MEMBERS t ON p.PROJECT_ID = t.PROJECT_ID
    AND t.ROLE IN ('PGM', 'PFA', 'CTM')
    LEFT JOIN BUSANA.EMPLOYEE_MASTER_CURRENT e ON t.SUPPORT_TEAM_MEMBER = e.EID
GROUP BY p.PROJECT_ID,
    p.PROGRAM_NAME,
    -- p.PROGRAM_TIER,
    -- p.PURSUIT_FLAG,
    -- p.BAPL,
    p.SEGMENT,
    p.SECTOR,
    p.DIVISION,
    -- p.BU_GL,
    p.BUSINESS,
    -- p.HERITAGE,
    p.CONTRACT_TYPE,
    -- p.BA_RG,
    -- p.LEGAL_ENTITY,
    -- p.BUSINESS_CATEGORY,
    -- p.PWIN,
    p.MAJOR_PROJECT,
    p.CV,
    -- p.PFA_LEAD,
    -- p.PM_LEAD,
    p.ACTIVEINACTIVE,
    p.PS_START_DATE,
    p.PS_END_DATE,
    -- p.ULT_CUSTOMER,
    -- p.DIR_CUSTOMER,
    -- p.BUS_ARRANGEMENT,
    -- p.ULTIMATE_CONTRACT_ID,
    -- p.SOURCE,
    -- p.SOURCE_LOAD_TIME,
    -- p.LOAD_TIME
    p.PS_CONTRACT_NUMBER