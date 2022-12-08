"""
Error/Exception handling for Email Settings related models
"""


class EmailSettingsError(Exception):
    """ Base Error for EmailSettings model """

    def __init__(self, message, status=400):
        super().__init__()
        self.message = message
        self.status = status

    def __str__(self):
        """ String Representation of EmailSettings Model Error """

        return "Email Settings Error[Message(%s) Status(%s)]" % (
            self.message,
            self.status,
        )


class EmailSettingsUpsertError(EmailSettingsError):
    """ Upsert Error for EmailSettings Model """

    def __str__(self):
        """ String Representation of EmailSettings Upsert Error """

        return "EmailSettings Upsert Error: %s" % self.message
