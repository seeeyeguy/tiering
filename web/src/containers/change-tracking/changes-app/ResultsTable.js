import React from "react";
import styled from "styled-components";
import moment from "moment";
import PulseLoader from "react-spinners/PulseLoader";

import { StyledTable } from "../../../components/StyledComponents";

const Centered = styled.div`
  position: relative;
  top: 45%;
  transform: translateY(-45%);
  text-align: center;
  color: var(--color-stealth);
  font-size: 2em;
`;

const TopRightHoverable = styled.div`
  position: relative;
  top: 1rem;
  right: 1.5rem;
  width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  maxLength="10" &:hover {
    overflow: visible;
    white-space: unset;
  }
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
            <th>Project Name</th>
            <th>Calculated Tier</th>
            <th>Proposed Tier</th>
            <th>Final Tier</th>
            <th>Last Editor</th>
            <th>Comments</th>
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
                  title="Click to open most recent version of this Project in a new tab"
                >
                  <td>{rev.proj_description}</td>
                  <td>{rev.calculated_tier}</td>
                  <td>{rev.proposed_tier}</td>
                  <td>{rev.final_tier}</td>
                  <td>{rev.last_edited_by}</td>
                  <TopRightHoverable>{rev.comments}</TopRightHoverable>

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
