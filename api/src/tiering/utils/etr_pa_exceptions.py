"""
Error/Exception handling for ETR PA related models
"""


class EtrPaMappingError(Exception):
    """ Base Error for EnterprisePAMapping model """

    def __init__(self, message, status=400):
        super().__init__()
        self.message = message
        self.status = status

    def __str__(self):
        """ String Representation of EnterprisePAMapping Model Error """

        return "ETR PA Mapping Error[Message(%s) Status(%s)]" % (
            self.message,
            self.status,
        )


class EtrPaMappingUpsertError(EtrPaMappingError):
    """ Upsert Error for EnterprisePAMapping Model """

    def __str__(self):
        """ String Representation of EnterprisePAMapping Upsert Error """

        return "EnterprisePAMapping Upsert Error: %s" % self.message
