"""
This script will read the proposal workflow contents from a CSV file
and insert them into the ProposalSummaryHelper table.
"""
from score_calculator.models.ProposalSummaryHelper import ProposalSummaryHelper as PSH
import pandas as pd

def run():
    proposal_df = pd.read_csv("/tiering/score_calculator/scripts/data/proposal_workflow.csv")
    for index, row in proposal_df.iterrows():
        weight = row['Weight']
        score = row['Score']
        proposal_contract_type = row['Contract Type'] if row['Contract Type'] == row['Contract Type'] else ""
        strategic_importance = row['Strategic Importance'] if row['Strategic Importance'] == row['Strategic Importance'] else ""
        program_type = row['Program Type'] if row['Program Type'] == row['Program Type'] else ""
        solution_type = row['Solution Type'] if row['Solution Type'] == row['Solution Type'] else ""  
        teaming_content = row['Teaming Content'] if row['Teaming Content'] == row['Teaming Content'] else ""
        international_domestic_commercial = row['International/Domestic/Commercial'] if row['International/Domestic/Commercial'] == row['International/Domestic/Commercial'] else ""  
        total_discretionary_investment = row['Total Discretionary Investment'] if row['Total Discretionary Investment'] == row['Total Discretionary Investment'] else ""  
        sole_source = row['Sole Source'] if row['Sole Source'] == row['Sole Source'] else ""  
        prime_vs_sub = row['Prime vs Sub'] if row['Prime vs Sub'] == row['Prime vs Sub'] else ""
        entry_to_add = PSH(weight=weight, score=score, proposal_contract_type_hidden=proposal_contract_type, proposal_contract_type=proposal_contract_type, strategic_importance_hidden=strategic_importance, strategic_importance=strategic_importance, program_type_hidden=program_type, program_type=program_type, solution_type_hidden=solution_type, solution_type=solution_type, teaming_content_hidden=teaming_content, teaming_content=teaming_content, international_domestic_commercial_hidden=international_domestic_commercial, international_domestic_commercial=international_domestic_commercial, total_discretionary_investment_hidden=total_discretionary_investment, total_discretionary_investment=total_discretionary_investment, sole_source_hidden=sole_source, sole_source=sole_source, prime_vs_sub_hidden=prime_vs_sub, prime_vs_sub=prime_vs_sub)
        entry_to_add.save()
    print("All items have been inserted into tiering_proposal_summary_table!")
run()