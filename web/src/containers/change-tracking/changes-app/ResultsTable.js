import React from "react";
import styled from "styled-components";
import moment from "moment";
import PulseLoader from "react-spinners/PulseLoader";

const StyledTable = styled.div`
  --custom-header-height: 2rem;

  flex-grow: 1;
  margin-bottom: 5rem;

  table {
    display: block;
    height: 100%;
    position: relative;
    background-color: var(--color-light-grey) !important;
    flex-grow: 1;

    /* Style the thead and any head cells */
    & > thead {
      border-right: 0.4em solid var(--color-stealth-light) !important;

      th {
        border-color: var(--color-stealth-light) !important;
        background-color: var(--color-stealth-light);
        color: var(--color-light-grey) !important;
        height: var(--custom-header-height) !important;
        padding: 0.5em;
        padding-left: 0.85em;
        color: white !important;
      }
    }

    /* Styles for the body */
    & > tbody {
      height: 30em;
      display: block;
      overflow-y: auto;
      overflow-x: visible;
      position: absolute;
      top: var(--custom-header-height);
      right: 0;
      left: 0;
      bottom: 0;
      background-color: var(--color-light-grey-dark);
      border-left: 1px solid var(--color-light-grey-dark);
      border-right: 1px solid var(--color-light-grey-dark);
      border-bottom: 1px solid var(--color-light-grey-dark);
    }

    /* Styles for all rows, and non-head cells */
    tr {
      display: table;
      table-layout: fixed;
      width: 100%;
      background-color: white;
      font-size: 0.85em;
      background-color: var(--color-white);

      &.is-selected {
        background-color: var(--color-data-blue) !important;
        color: var(--color-stealth) !important;

        & > td {
          border-color: var(--color-data-blue) !important;
        }
      }

      &:hover.is-selected {
        background-color: var(--color-data-blue-light) !important;
        color: var(--color-stealth) !important;

        & > td {
          border-color: var(--color-data-blue) !important;
        }
      }

      &:hover {
        background-color: var(--color-light-grey) !important;
        color: var(--color-stealth) !important;

        & > td {
          border-color: var(--color-light-grey-dark) !important;
        }
      }
    }
  }
`;

const Centered = styled.div`
  position: relative;
  top: 45%;
  transform: translateY(-45%);
  text-align: center;
  color: var(--color-stealth);
  font-size: 2em;
`;

const ResultsTable = ({ revisions, loading }) => {
  /*  revisions takes the form
      {
        "program_name": [
          {
              "id": 123,
              "comment": "Some comment here",
              "final_tier": 1,
              ...
          },
          ...
        ],
        ...
      }

      We want every revision to be a row.
      Columns: program_name, comment, final tier
  */

  return (
    <StyledTable>
      <table class="table">
        <thead>
          <tr>
            <th>Program Name</th>
            <th>Calculated Tier</th>
            <th>Proposed Tier</th>
            <th>Final Tier</th>
            <th>Last Editor</th>
            <th>Last Edit Date</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <Centered>
              <div className="sweet-loading">
                <PulseLoader
                  size={25}
                  margin={7}
                  color={"var(--color-stealth-lighter)"}
                  loading={true}
                />
              </div>
            </Centered>
          ) : Object.keys(revisions).length === 0 &&
            revisions.constructor === Object ? (
            <Centered>No results for query</Centered>
          ) : (
            Object.entries(revisions).map(([program_name, revs]) => {
              const thisProgram = revs.map(rev => (
                <tr
                  onClick={() =>
                    window.open(`/score-calculator/${rev.id}`, "_blank")
                  }
                  title="Click to open this version in a new tab"
                >
                  <td>{program_name}</td>
                  <td>{rev.calculated_tier}</td>
                  <td>{rev.proposed_tier}</td>
                  <td>{rev.final_tier}</td>
                  <td>{rev.last_edited_by}</td>
                  <td>{moment(rev.last_edited_at).calendar()}</td>
                </tr>
              ));

              return (
                <>
                  {thisProgram}
                  <div
                    style={{
                      height: "1px",
                      width: "100%",
                      backgroundColor: "var(--color-light-grey-dark)",
                    }}
                  ></div>
                </>
              );
            })
          )}
        </tbody>
      </table>
    </StyledTable>
  );
};

export default ResultsTable;
