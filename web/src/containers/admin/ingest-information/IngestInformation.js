import React from "react";
import styled from "styled-components";
import PulseLoader from "react-spinners/PulseLoader";
import { TitledBox, Column } from "@pmo-common/react-components";

import { StyledTable } from "components/StyledComponents";

import * as API from "containers/admin/utils/api";

const Centered = styled.div`
  position: relative;
  top: 45%;
  transform: translateY(-45%);
  text-align: center;
  color: var(--color-stealth);
  font-size: 2em;
`;

const IngestInformation = () => {
  const [loading, setLoading] = React.useState(false);

  const [stats, setStats] = React.useState(null);

  // Background color for the Number of Days Since Last Ingest column
  const [bgColor, setBGColor] = React.useState("");

  React.useEffect(() => {
    setLoading(true);
    API.getPIMIngestStats()
      .then(data => {
        console.log(data);
        if (
          data &&
          data.numIngested !== null &&
          data.numDays !== null &&
          data.ingestDate !== null
        ) {
          setStats({ ...data });

          // Get the number of days since the last ingest
          // ocurred to determine the background color for the cell
          const numberOfDays = data.numDays;

          // Set default color to light green
          let color = "var(--color-success-lightish)";

          // If the number of days is between 4 and 7 days then
          // the color will be set to a yellow color
          if (numberOfDays >= 4 && numberOfDays <= 7) {
            color = "var(--color-highlight-lightish)";
          }
          // If the number of days exceeds 7 days then the color will
          // be set to red
          else if (numberOfDays > 7) {
            color = "var(--color-vibrant-red-lightest)";
          }

          setBGColor(color);
        }
      })
      .catch(err => {
        console.log(err);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <TitledBox
      title="PIM Ingest Information"
      style={{ position: "relative", height: "28em" }}
    >
      <Column>
        <ul>
          <li>
            <p>
              <b>Last Ingest Date: </b>
              The most recent date where at least 1 project was ingested from PIM.
              <br />
              Note: This date is not the most recent date where the PIM ingest job was
              ran by the application.
            </p>
          </li>
          <li>
            <p>
              <b>Number of Projects: </b>
              Represents the total amount of projects that were ingested from PIM on the
              Last Ingest Date.
            </p>
          </li>
          <li>
            <p>
              <b>Number of Days Since Last Ingest: </b>
              Represents the amount of days between today and the Last Ingest date
              <br />
              Note:This field has the following color code:
              <b>
                <ul>
                  <li>Green: Number of Days Since Last Ingest {"<"} 4 days</li>
                  <li>
                    Yellow: 4 {"<="} Number of Days Since Last Ingest {"<="} 7 days
                  </li>
                  <li>Red: Number of Days Since Last Ingest {">"} 7 days</li>
                </ul>
              </b>
            </p>
          </li>
        </ul>
      </Column>
      <StyledTable style={{ flexGrow: 0, maxHeight: 1 }}>
        <table className="table" style={{ height: "50%", flexGrow: 0 }}>
          <thead>
            <tr>
              <th style={{ fontSize: "15px" }}>Last Ingest Date</th>
              <th style={{ fontSize: "15px" }}>Number of Projects Ingested</th>
              <th style={{ fontSize: "15px" }}>Number of Days Since Last Ingest</th>
            </tr>
          </thead>

          <tbody style={{ height: "3em" }}>
            {loading && (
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
            )}
            {stats === null ? (
              <tr style={{ textAlign: "center" }}>
                <td />
                <td>
                  <p style={{ fontSize: "20px" }}>No ingest data found</p>
                </td>
                <td />
              </tr>
            ) : (
              <tr>
                <td style={{ fontSize: "20px" }}>
                  <b>{stats?.ingestDate}</b>
                </td>
                <td style={{ fontSize: "20px" }}>
                  <b>{stats?.numIngested}</b>
                </td>
                <td style={{ backgroundColor: bgColor, fontSize: "20px" }}>
                  <b>{stats?.numDays}</b>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </StyledTable>
    </TitledBox>
  );
};

export default IngestInformation;
