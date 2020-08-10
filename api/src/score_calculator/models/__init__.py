import importlib
import os
from score_calculator.models.Job import Job

for module in os.listdir(os.path.dirname(__file__)):
    if module == "__init__.py" or module[-3:] != ".py":
        continue
    importlib.import_module("score_calculator.models.%s" % module[:-3])

