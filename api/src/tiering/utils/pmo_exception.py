class PMOException(Exception):
    """Exception class for Tiering-specific errors."""

    def __init__(self, message, status):
        """Constructor"""
        super().__init__()
        self.message = message
        self.status = status

    def __str__(self):
        """To-string function"""
        return f"PMOException (status {self.status}): {self.message}"
