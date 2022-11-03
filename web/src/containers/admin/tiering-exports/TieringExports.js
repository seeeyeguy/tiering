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
  const [buttonMissingStatus, setButtonMissingStatus] = React.useState(
    BUTTON_STATE.STANDBY
  );

  const [lastUpdated, setLastUpdated] = React.useState("");

  // When page loads, fetch complete Tiering table
  // report timestamp.
  React.useEffect(() => {
    API.fetchCompleteTieringTableReportTimestamp()
      .then(resp => resp.data)
      .then(resp => {
        if (resp.lastUpdated !== null) {
          var timestamp = moment
            .utc(resp.last_updated, "MM-DD-YYYY HH-mm-ss")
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
  const downloadMissingExcelExport = () => {
    setButtonMissingStatus(BUTTON_STATE.PROCESSING);
    API.getMissingExport()
      .then(() => setButtonMissingStatus(BUTTON_STATE.DOWNLOAD_COMPLETE))
      .then(async () => await sleep(200))
      .then(() => setButtonMissingStatus(BUTTON_STATE.STANDBY));
  };

  return (
    <>
      <EqualColumns>
        <>
          <DownloadButton
            title="Refresh Complete Tiering Table Report"
            downloadButtonOnClick={refreshCompleteTieringTableReport}
            color="is-warning"
            status={refreshButtonStatus}
          />{" "}
          {lastUpdated ? (
            <PulledLeftItalics>{`Last updated ${lastUpdated}`}</PulledLeftItalics>
          ) : (
            ""
          )}
        </>
        <DownloadButton
          title="Export Complete Tiering Table"
          downloadButtonOnClick={downloadCompleteExcelExport}
          color="is-warning"
          status={buttonExportAllStatus}
        />
        <DownloadButton
          title="Export Missing Contact Info"
          color="is-info"
          downloadButtonOnClick={downloadMissingExcelExport}
          status={buttonMissingStatus}
        />
      </EqualColumns>
    </>
  );
};

export default TieringExports;
