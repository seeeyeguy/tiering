class PMOException(Exception):
    def __init__(self, message, status):
        """Constructor"""
        super(Exception, self).__init__()
        self.message = message
        self.status = status

    def __str__(self):
        """To-string function"""
        return f"PMOException (status {self.status}): {self.message}"
