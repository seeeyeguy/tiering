import React from "react";
import { TitledBox, EqualColumns, Column } from "@pmo-common/react-components";

import { BUTTON_STATE } from "components/Button";
import DownloadButton from "containers/admin/utils/components/DownloadButton";
import FileUploader from "containers/admin/utils/components/FileUploader";
// import FileUploader from "containers/admin/pursuit-priority/FileUploader";
import * as API from "containers/admin/utils/api";
import { sleep } from "containers/admin/utils/utils";

import api from "utils/api";

const DROPZONE_MSG = (
  // eslint-disable-next-line jsx-a11y/label-has-associated-control
  <label>
    Drag & Drop File Here
    <br />
    or Click to Upload
    <br />
    Pursuit Priority
  </label>
);

const PursuitPriority = () => {
  const [buttonPriorityExportStatus, setButtonPriorityExportStatus] = React.useState(
    BUTTON_STATE.STANDBY
  );
  const [buttonStrategicValidate, setButtonValidateStatus] = React.useState(
    BUTTON_STATE.STANDBY
  );
  const [isFileUploading, setIsFileUploading] = React.useState(false);

  // OnClick function for Pursuit Priorites export button
  const downloadPriorityExport = () => {
    setButtonPriorityExportStatus(BUTTON_STATE.PROCESSING);
    API.getPursuitPrioritesExport()
      .then(() => setButtonPriorityExportStatus(BUTTON_STATE.PROCESS_STARTED))
      .then(async () => await sleep(2000))
      .then(() => setButtonPriorityExportStatus(BUTTON_STATE.STANDBY))
      .catch(async err => {
        console.error(`ERROR: ${err}`);
        setButtonPriorityExportStatus(BUTTON_STATE.PROCESS_FAILED);
        await sleep(2000);
        setButtonPriorityExportStatus(BUTTON_STATE.STANDBY);
      });
  };

  // OnClick function for Pursuit Priorites validate button
  const validateStrategicImport = () => {
    setButtonValidateStatus(BUTTON_STATE.PROCESSING);
    API.validateStrategicImportance().then(async resp => {
      const processState = resp.data.status
        ? BUTTON_STATE.PROCESS_SUCCESS
        : BUTTON_STATE.PROCESS_FAILED;
      setButtonValidateStatus(BUTTON_STATE.PROCESS_STARTED);
      await sleep(2000);
      setButtonValidateStatus(processState);
      await sleep(2000);
      setButtonValidateStatus(BUTTON_STATE.STANDBY);
    });
  };

  return (
    <>
      <TitledBox title="Upload Pursuit Priority">
        <Column>
          <span>
            <b>General Rules: </b>
            <ul>
              <li>
                The import template must be an .xlsx, .xls, .xlsm. We will not be
                supporting .csv files.
              </li>
              <li>Upload one file at a time.</li>
              <li>
                <b> Required columns: </b>
                Sector, Opportunity Name, and Priority Level.
              </li>
              <li>Please wait ~1 minute after uploading to process file.</li>
            </ul>
          </span>
          <br />
          <p>
            <b>Update Strategic Importance: </b>
            Upload excel file with new strategic importance.
          </p>
          <p>
            <b>Export Pursuit Priorities: </b>
            Exports the current pursuit priorities.
          </p>
          <p>
            <b>Validate Strategic Importance: </b>
            Verify that current strategic importance file is correct.
          </p>
        </Column>
      </TitledBox>
      {/* <FileUploader setUploading={setIsFileUploading} /> */}
      <FileUploader
        dropzoneId={"dropzonepursuitpriority"}
        fileZoneMessage={DROPZONE_MSG}
        setUploading={setIsFileUploading}
        uploadUrl={api.SCORE_CALCULATOR.v1.UPDATE_STRATEGIC_IMPORTANCE}
      />

      <br />
      <EqualColumns>
        <DownloadButton
          title="Export Pursuit Priorities"
          downloadButtonOnClick={downloadPriorityExport}
          status={buttonPriorityExportStatus}
          disabled={isFileUploading}
        />
        <DownloadButton
          title="Validate Strategic Importance"
          color="is-warning"
          downloadButtonOnClick={validateStrategicImport}
          status={buttonStrategicValidate}
          disabled={isFileUploading}
        />
      </EqualColumns>
    </>
  );
};

export default PursuitPriority;
