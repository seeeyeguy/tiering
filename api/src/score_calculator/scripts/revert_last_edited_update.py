# This script is being written to revert a modification to the last_updated_at 
# and last_updated_by fields  caused by the script fix_org_data.oy on 
# 2020/08/18 @ 2:57PM
# This script is likely only going to be run one time.

from datetime import datetime
import pytz

from reversion.models import Version
from reversion.models import Revision

from score_calculator.models.ProjectTable import ProjectTable


def run():
    # Affected date range as observed in prod DB:
    # 2020-08-18 18:57:36.1953370 --> 2020-08-18 18:57:54.2180810
    LATEST_REVERT_DATE = datetime(2020, 8, 18, 18, 58, 0, 0, tzinfo=pytz.utc)

    # Iterate over all projects
    for project in ProjectTable.objects.all():
        # Russell has indicated he does *NOT* want this script to revert any edits made
        # after prod deployed on 2020/08/18 @ 2:57PM.

        # So only revert things which haven't been edited since then
        if project.last_edited_at <= LATEST_REVERT_DATE:
            all_versions_for_project = Version.objects.get_for_object(project)
            # Versions are ordered most recent to oldest (see below experiment)
            
            # >>> versions[0].field_dict["last_edited_at"]
            # datetime.datetime(2020, 6, 26, 11, 37, 42, 685000, tzinfo=<UTC>)
            # >>> versions[2].field_dict["last_edited_at"]
            # datetime.datetime(2020, 6, 26, 11, 37, 26, 190000, tzinfo=<UTC>)
            # >>> versions[4].field_dict["last_edited_at"]
            # datetime.datetime(2020, 6, 19, 22, 15, 34, 311000, tzinfo=<UTC>)

            # Thus, [0] is most recent
            last_version = all_versions_for_project[0]

            # Restore the previous last edited at date
            project.last_edited_at = last_version.field_dict["last_edited_at"]

            # Save _without_ updating the date field again
            project.save_without_date_update()
