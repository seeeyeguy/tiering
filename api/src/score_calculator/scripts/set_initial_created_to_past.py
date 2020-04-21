from reversion.models import Revision
from dateutil.parser import parse


def run():
    all_initials = Revision.objects.filter(comment="Initial version.")
    jan_first_2020 = parse("2020/01/01 00:00:00 EST")

    for rev in all_initials:
      rev.date_created = jan_first_2020
      rev.save()

