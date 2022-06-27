import pandas as pd
import numpy as np
import nltk
import re

from score_calculator.models.ProjectTable import ProjectTable


def run():

    df = pd.DataFrame(list(ProjectTable.objects.all().values()))

    # df["pa_number"] = df["pa_number"].replace("_|-", " ", regex=True)

    nltk.download("brown")

    english = set(w.upper() for w in nltk.corpus.brown.words())

    df["OOV"] = df["pa_number"].apply(lambda x: not set(x).issubset(english))

    print(df[["pa_number", "OOV"]].loc[df["OOV"] == False])

    df[["pa_number", "OOV"]].loc[df["OOV"] == True].to_csv(
        "pa_number_with_no_words.csv"
    )
