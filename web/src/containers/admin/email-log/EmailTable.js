import React from "react";
import styled from "styled-components";
import moment from "moment";
import PulseLoader from "react-spinners/PulseLoader";

import { StyledTable } from "components/StyledComponents";

const Centered = styled.div`
  position: relative;
  top: 45%;
  transform: translateY(-45%);
  text-align: center;
  color: var(--color-stealth);
  font-size: 2em;
`;

const makeTableRows = emails => {
  if (emails && "emails" in emails) {
    const tableRows = emails["emails"].map(email => {
      const sent = email.email_succeeded ? "Yes" : "No";
      const mismatch = email.mismatch ? "Yes" : "No";
      const email_type = {
        ingest: "New from PIM",
        crm_ingest: "New from CRM",
        update: "User Edit",
        request_update: "Request for Annual Update",
        project_added: "New Project Added",
      }[email.case];

      const recipients = email.recipients.replace("[", "").replace("]", "");

      return (
        <tr key={email.id}>
          <td>{email.project}</td>
          <td style={{ width: "126px" }}>{email.pa_number}</td>
          <td style={{ width: "126px" }}>{email.opportunity_id}</td>
          <td style={{ width: "266px" }}>
            {recipients ? recipients : "No recipients found"}
          </td>
          <td>{email_type}</td>
          <td>{sent}</td>
          <td>{moment(email.date_sent).calendar()}</td>
          <td>{mismatch}</td>
        </tr>
      );
    });
    return tableRows;
  }

  return (
    <tr>
      <td>
        <Centered>No results for query</Centered>
      </td>
    </tr>
  );
};

const ResultsTable = ({ emails, loading }) => {
  return (
    <StyledTable>
      <table className="table">
        <thead>
          <tr>
            <th>Project Name</th>
            <th style={{ width: "126px" }}>PA Number</th>
            <th style={{ width: "126px" }}>CRM ID</th>
            <th style={{ width: "266px" }}>Recipients</th>
            <th>Type of Email</th>
            <th>Email Was Sent</th>
            <th>Email Attempt Date</th>
            <th>Was There A Mismatch</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td>
                <Centered>
                  <PulseLoader
                    size={25}
                    margin={7}
                    color={"var(--color-stealth-lighter)"}
                    loading={true}
                  />
                </Centered>
              </td>
            </tr>
          ) : (
            makeTableRows(emails)
          )}
        </tbody>
      </table>
    </StyledTable>
  );
};

export default ResultsTable;
