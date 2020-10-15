import logging
import pyodbc
from pytz import UTC
from datetime import timedelta, datetime
from score_calculator.models.ProjectTable import ProjectTable
from score_calculator.utils.revisions import query_changes_in_daterange
from score_calculator.utils.notification import send_new_projects_email
from tiering.utils.pmo_exception import PMOException
from tiering.utils.email_utils import get_program_manager_email_list, get_contract_manager,get_contract_manager_email_list
from tiering.models.pmeomdwh import PMEOMDWHMapping as PMM

LOGGER = logging.getLogger(__name__)

def email_if_less_than_one_day_old():
    """
    Evaluates the list of projects in Tiering and sends an email for 
    the projects that have been created within the last 24 hours.
    """    
    try:
        # Today's date
        today = UTC.localize(datetime.now())

        # Yesterday's date
        yesterday = UTC.localize(datetime.now() - timedelta(days=1))
        
        #Retrieve a dictionary with newly created projects
        projects = query_changes_in_daterange(yesterday,today,True,0)

        if not projects:
            #Do nothing, no new project was created within the last 24 hours
            LOGGER.info("NO-OP - no project was created within the last 24 hours.")        
        else:             
            
            #List with all the newly created projects found in ProjectTable
            new_projects = []

            #Loop throught the keys of the new_projects dictionary to extract the pa numbers
            for key in projects.keys():
                #The pa number is enclosed within a parenthesis pair
                #The first split retrieves the string element to the right of the opening 
                #parenthesis '('. The second split retrieves the string element to the left 
                #of the closing parenthesis ')'.
                pa_num = key.split('(')[1].split(')')[0]
                #Get the project object from the ProjectTable by filtering for pa_number
                new_projects.append(ProjectTable.objects.get(pa_number = pa_num))            

            #Send new projects report email to BOOTS Team           
            send_new_projects_email(new_projects)

            LOGGER.info("New Projects email report sent.")                    
    
    except pyodbc.Error as ex:
        sqlstate = ex.args[0]
        if sqlstate == "28000":
            LOGGER.info("GCS Connection failed: check password")

def run():
    """Sends an email report to the boots team(boots@L3harris.com)
       with a list of PA's added the day before along with their POCs, Contract Value and PoP
    """
    email_if_less_than_one_day_old()
   