import logging
import pyodbc
from tiering.models.gcsdwh import (
    ProgramManagerMapping as PMM,
    ContractManagerMapping as CMM,
)
from tiering.settings import DATABASES
LOGGER = logging.getLogger(__name__)

def get_program_manager_email_list(pa_number: str) -> []:
    """Given a pa_number, return the email addresses for the associated
    program_manager(s). Ideally, there is only one matching pairing of
    pa_number and program_manager, but this is not guaranteed due to
    legacy systems. A list of email addresses strings is expected by the
    caller.

    Return:
    Either an empty list if the program_manager is not known, or a list
    of the email address strings needed by the caller.
    """

    if not pa_number:
        return []

    rows = []     
    try:
        #Tries connection to GCH Database
        dbHost = DATABASES['gcsdwh']['HOST']
        dbUsername = DATABASES['gcsdwh']['USER']
        dbPassword = DATABASES['gcsdwh']['PASSWORD']
        dbdriver = DATABASES['gcsdwh']['OPTIONS']['driver']
        cnxn = pyodbc.connect('DRIVER={%s};SERVER=%s;DATABASE=%s;UID=%s;PWD=%s' % (dbdriver, dbHost, PMM, dbUsername, dbPassword))            
        rows = PMM.objects.filter(pa_number=str(pa_number))

    except pyodbc.Error as ex:
            sqlstate = ex.args[0]
            if sqlstate == '28000':
                LOGGER.error("GCH Connection failed: check password")              


    if not rows:
        return []

    email_list = []

    for row in rows:
        if row.program_manager:
            name = row.program_manager.split(",")
            lname = name[0].split(" ")[0].strip()
            fname = name[1].split(" ")[0].strip()
            address = f"{fname}.{lname}@l3harris.com"
            email_list.append(address)

    return email_list


def get_contract_manager_email_list(pa_number: str) -> []:
    """Given a pa_number, return the email addresses for the associated
    contract_manager(s). Ideally, there is only one matching pairing of
    pa_number and program_manager, but this is not guaranteed due to
    legacy systems. A list of email addresses strings is expected by the
    caller.

    Return:
    Either an empty list if the program_manager is not known, or a list
    of the email address strings needed by the caller.
    """

    if not pa_number:
        return []

    rows = [] 
    try:
        dbHost = DATABASES['gcsdwh']['HOST']
        dbUsername = DATABASES['gcsdwh']['USER']
        dbPassword = DATABASES['gcsdwh']['PASSWORD']
        dbdriver = DATABASES['gcsdwh']['OPTIONS']['driver']
        cnxn = pyodbc.connect('DRIVER={%s};SERVER=%s;DATABASE=%s;UID=%s;PWD=%s' % (dbdriver, dbHost, CMM, dbUsername, dbPassword))      
        rows = CMM.objects.filter(pa_number=str(pa_number))

    except pyodbc.Error as ex:
            sqlstate = ex.args[0]
            if sqlstate == '28000':
                LOGGER.error("GCH Connection failed: check password")   

    if not rows:
        return []

    email_list = []

    for row in rows:
        if row.contract_manager:
            name = row.contract_manager.split(",")
            lname = name[0].split(" ")[0].strip()
            fname = name[1].split(" ")[0].strip()
            address = f"{fname}.{lname}@l3harris.com"
            email_list.append(address)

    return email_list       

def get_contract_manager(pa_number: str) -> str:
    if not pa_number:
        return "No PA number given"

    rows = [] 
    try:
        dbHost = DATABASES['gcsdwh']['HOST']
        dbUsername = DATABASES['gcsdwh']['USER']
        dbPassword = DATABASES['gcsdwh']['PASSWORD']
        dbdriver = DATABASES['gcsdwh']['OPTIONS']['driver']
        cnxn = pyodbc.connect('DRIVER={%s};SERVER=%s;DATABASE=%s;UID=%s;PWD=%s' % (dbdriver, dbHost, CMM, dbUsername, dbPassword))      
        rows = CMM.objects.filter(pa_number=str(pa_number))

    except pyodbc.Error as ex:
            sqlstate = ex.args[0]
            if sqlstate == '28000':
                LOGGER.error("GCH Connection failed: check password")   

    if not rows:
        return "No results"

    return rows.contract_manager    
      
def get_program_manager(pa_number: str) -> str:
    if not pa_number:
        return "No PA Number given"

    rows = [] 
    try:
        dbHost = DATABASES['gcsdwh']['HOST']
        dbUsername = DATABASES['gcsdwh']['USER']
        dbPassword = DATABASES['gcsdwh']['PASSWORD']
        dbdriver = DATABASES['gcsdwh']['OPTIONS']['driver']
        cnxn = pyodbc.connect('DRIVER={%s};SERVER=%s;DATABASE=%s;UID=%s;PWD=%s' % (dbdriver, dbHost, CMM, dbUsername, dbPassword))      
        rows = PMM.objects.filter(pa_number=str(pa_number))
        pm= rows.program_manager 
        pm= "Susie Walkins"

    except pyodbc.Error as ex:
            sqlstate = ex.args[0]
            if sqlstate == '28000':
                LOGGER.error("GCH Connection failed: check password")   

    if not rows:
        return "No results"

    return pm          


