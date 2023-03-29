import React from "react";
import moment from "moment";
import { EqualColumns } from "@pmo-common/react-components";

import { BUTTON_STATE } from "components/Button";
import { PulledLeftItalics } from "components/StyledComponents";
import * as API from "containers/admin/utils/api";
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
      {lastUpdated ? (
        <PulledLeftItalics>{`Export Table last updated ${lastUpdated}`}</PulledLeftItalics>
      ) : (
        ""
      )}
      <br />
      <EqualColumns>
        <DownloadButton
          title="Refresh Complete Tiering Table Report"
          downloadButtonOnClick={refreshCompleteTieringTableReport}
          color="is-warning"
          status={refreshButtonStatus}
        />
        <DownloadButton
          title="Export Complete Tiering Table"
          downloadButtonOnClick={downloadCompleteExcelExport}
          color="is-warning"
          status={buttonExportAllStatus}
        />
        <DownloadButton
          title="Export Enterprise Tiering Table"
          downloadButtonOnClick={downloadEnterpriseExcelExport}
          color="is-warning"
          status={buttonExportEnterpriseStatus}
        />
      </EqualColumns>
      <EqualColumns>
        <DownloadButton
          title="Export Missing Contact Info"
          color="is-info"
          downloadButtonOnClick={downloadMissingExcelExport}
          status={buttonMissingStatus}
        />
        <DownloadButton
          title="Export Summarized Tiering Table"
          downloadButtonOnClick={downloadSummarizedExcelExport}
          status={buttonSummarizedStatus}
        />
      </EqualColumns>
    </>
  );
};

export default TieringExports;
