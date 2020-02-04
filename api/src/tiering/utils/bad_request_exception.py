class BadRequestException(Exception):
    """General Exception for malformed user input"""

    def __init__(self, message):
        super().__init__()

        self.message = "Bad Request/User Input: %s" % message
        self.status = 400