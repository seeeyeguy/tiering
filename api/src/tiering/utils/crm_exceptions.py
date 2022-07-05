"""
Error/Exception handling for CRM related models
"""


class CRMMappingError(Exception):
    """ Base Error for CRMTieringMapping model """

    def __init__(self, message, status=400):
        super().__init__()
        self.message = message
        self.status = status

    def __str__(self):
        """ String Representation of CRMTieringMapping Model Error """

        return "CRM Mapping Error[Message(%s) Status(%s)]" % (self.message, self.status)


class CRMMappingUpsertError(CRMMappingError):
    """ Upsert Error for CRMTieringMapping Model """

    def __str__(self):
        """ String Representation of CRMTieringMapping Upsert Error """

        return "CRMTieringMapping Upsert Error: %s" % self.message
