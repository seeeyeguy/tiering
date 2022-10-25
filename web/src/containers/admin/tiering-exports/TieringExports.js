import React from "react";
import { EqualColumns } from "@pmo-common/react-components";

import { BUTTON_STATE } from "components/Button";
import * as API from "containers/admin/utils/api";
import DownloadButton from "containers/admin/utils/components/DownloadButton";
import { sleep } from "containers/admin/utils/utils";

const TieringExports = () => {
  const [
    buttonGenerateExportAllStatus,
    setGenerateButtonExportAllStatus,
  ] = React.useState(BUTTON_STATE.STANDBY);
  const [buttonExportAllStatus, setButtonExportAllStatus] = React.useState(
    BUTTON_STATE.STANDBY
  );
  const [buttonMissingStatus, setButtonMissingStatus] = React.useState(
    BUTTON_STATE.STANDBY
  );

  const generateCompleteExcelExport = () => {
    setGenerateButtonExportAllStatus(BUTTON_STATE.PROCESSING);
    API.generateCompleteExcelExport()
      .then(() => setGenerateButtonExportAllStatus(BUTTON_STATE.PROCESS_SUCCESS))
      .then(async () => await sleep(2000))
      .then(() => setGenerateButtonExportAllStatus(BUTTON_STATE.STANDBY))
      .catch(async err => {
        console.error(`ERROR: ${err}`);
        setGenerateButtonExportAllStatus(BUTTON_STATE.PROCESS_FAILED);
        await sleep(2000);
        setGenerateButtonExportAllStatus(BUTTON_STATE.STANDBY);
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
        <DownloadButton
          title="Generate Complete Tiering Table Export"
          downloadButtonOnClick={generateCompleteExcelExport}
          color="is-warning"
          status={buttonGenerateExportAllStatus}
        />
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
