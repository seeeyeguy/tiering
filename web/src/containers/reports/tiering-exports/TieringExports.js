import React from "react";
import moment from "moment";
import { EqualColumns, Column } from "@pmo-common/react-components";

import { BUTTON_STATE } from "components/Button";
import { PulledLeftItalics } from "components/StyledComponents";
import * as API from "containers/reports/utils/api";
import DownloadButton from "containers/admin/utils/components/DownloadButton";
import { sleep } from "containers/admin/utils/utils";

const TieringExports = () => {
  const [refreshButtonStatus, setRefreshButtonStatus] = React.useState(
    BUTTON_STATE.STANDBY
  );
  const [buttonExportAllStatus, setButtonExportAllStatus] = React.useState(
    BUTTON_STATE.STANDBY
  );
  const [
    buttonExportEnterpriseStatus,
    setButtonExportEnterpriseStatus,
  ] = React.useState(BUTTON_STATE.STANDBY);
  const [buttonMissingStatus, setButtonMissingStatus] = React.useState(
    BUTTON_STATE.STANDBY
  );
  const [buttonSummarizedStatus, setbuttonSummarizedStatus] = React.useState(
    BUTTON_STATE.STANDBY
  );

  const [lastUpdated, setLastUpdated] = React.useState("");

  // When page loads, fetch Complete Tiering Table
  // Report timestamp.
  React.useEffect(() => {
    API.fetchCompleteTieringTableReportTimestamp()
      .then(resp => resp.data)
      .then(resp => {
        if (resp.last_updated) {
          var timestamp = moment
            .utc(resp.last_updated, "MM-DD-YYYY_HH-mm-ss")
            .local()
            .calendar();
          setLastUpdated(timestamp);
        }
      });
  }, []);

  const refreshCompleteTieringTableReport = () => {
    setRefreshButtonStatus(BUTTON_STATE.PROCESSING);
    API.refreshCompleteTieringTableReport()
      .then(() => setRefreshButtonStatus(BUTTON_STATE.PROCESS_STARTED))
      .then(async () => await sleep(2000))
      .then(() => setRefreshButtonStatus(BUTTON_STATE.STANDBY))
      .catch(async err => {
        console.error(`ERROR: ${err}`);
        setRefreshButtonStatus(BUTTON_STATE.PROCESS_FAILED);
        await sleep(2000);
        setRefreshButtonStatus(BUTTON_STATE.STANDBY);
      });
  };

  const downloadCompleteExcelExport = () => {
    setButtonExportAllStatus(BUTTON_STATE.PROCESSING);
    API.getCompleteExport()
      .then(async () => setButtonExportAllStatus(BUTTON_STATE.DOWNLOAD_COMPLETE))
      .then(async () => await sleep(200))
      .then(() => setButtonExportAllStatus(BUTTON_STATE.STANDBY));
  };

  const downloadEnterpriseExcelExport = () => {
    setButtonExportEnterpriseStatus(BUTTON_STATE.PROCESSING);
    API.getEnterpriseTieringExport()
      .then(async () => setButtonExportEnterpriseStatus(BUTTON_STATE.DOWNLOAD_COMPLETE))
      .then(async () => await sleep(200))
      .then(() => setButtonExportEnterpriseStatus(BUTTON_STATE.STANDBY));
  };

  const downloadMissingExcelExport = () => {
    setButtonMissingStatus(BUTTON_STATE.PROCESSING);
    API.getMissingExport()
      .then(() => setButtonMissingStatus(BUTTON_STATE.DOWNLOAD_COMPLETE))
      .then(async () => await sleep(200))
      .then(() => setButtonMissingStatus(BUTTON_STATE.STANDBY));
  };

  const downloadSummarizedExcelExport = () => {
    setbuttonSummarizedStatus(BUTTON_STATE.PROCESS_STARTED);
    API.getSummarizedExport()
      .then(() => setbuttonSummarizedStatus(BUTTON_STATE.DOWNLOAD_COMPLETE))
      .then(async () => await sleep(1000))
      .then(() => setbuttonSummarizedStatus(BUTTON_STATE.STANDBY));
  };

  return (
    <>
      <ul>
        <li>
          Summarized Tiering Report: This report contains a reduced number of fields to
          make the report easier to read.
        </li>
        <li>
          Enterprise Tiering Report: Provides a list of Enterprise records and all of
          the PAs associated with the Enterprise.
        </li>
        <li>
          Refresh Complete Tiering Report: The Complete Tiering table is only updated
          once per hour. Pushing this button will update the report now. It takes a few
          minutes for the report to update.
        </li>
        <li>
          Complete Tiering Report: A complete list of all Tiering entries with every
          data field. Report is organized in tabs.
        </li>
        <li>
          Missing Contact Info: A list of all the programs that are missing some of the
          POCs (Program Manager, Contracts Manager, or Finance Manager).
        </li>
      </ul>
      <br />
      <EqualColumns>
        <DownloadButton
          title="Summarized Tiering Report"
          downloadButtonOnClick={downloadSummarizedExcelExport}
          color="is-info"
          status={buttonSummarizedStatus}
        />
        <DownloadButton
          title="Enterprise Tiering Report"
          downloadButtonOnClick={downloadEnterpriseExcelExport}
          color="is-info"
          status={buttonExportEnterpriseStatus}
        />
      </EqualColumns>
      {lastUpdated ? (
        <PulledLeftItalics
          style={{ marginLeft: "9rem" }}
        >{`Complete Tiering Report last updated ${lastUpdated}`}</PulledLeftItalics>
      ) : (
        ""
      )}
      <EqualColumns>
        <DownloadButton
          title="Refresh Complete Tiering Report"
          downloadButtonOnClick={refreshCompleteTieringTableReport}
          color="is-info"
          status={refreshButtonStatus}
        />
        <DownloadButton
          title="Complete Tiering Report"
          downloadButtonOnClick={downloadCompleteExcelExport}
          color="is-info"
          status={buttonExportAllStatus}
        />
        <DownloadButton
          title="Missing Contact Info"
          color="is-info"
          downloadButtonOnClick={downloadMissingExcelExport}
          status={buttonMissingStatus}
        />
      </EqualColumns>
    </>
  );
};

export default TieringExports;
