"""
Error/Exception handling for PIMIngestFilters related models
"""


class PIMIngestFiltersError(Exception):
    """ Base Error for PIMIngestFilters model """

    def __init__(self, message, status=400):
        super().__init__()
        self.message = message
        self.status = status

    def __str__(self):
        """ String Representation of PIMIngestFilters Model Error """

        return "PIM Filters Error[Message(%s) Status(%s)]" % (self.message, self.status)


class PIMIngestFiltersUpsertError(PIMIngestFiltersError):
    """ Upsert Error for PIMIngestFilters Model """

    def __str__(self):
        """ String Representation of PIMIngestFilters Upsert Error """

        return "PIMIngestFilters Upsert Error: %s" % self.message
