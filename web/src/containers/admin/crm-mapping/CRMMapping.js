import React from "react";
import { TitledBox, EqualColumns, Column } from "@pmo-common/react-components";

import { BUTTON_STATE } from "components/Button";

import DateRangePicker from "components/DateRangePicker";
import DownloadButton from "containers/admin/utils/components/DownloadButton";
import FileUploader from "containers/admin/utils/components/FileUploader";
import FormatErrorModal from "containers/admin/crm-mapping/FormatErrorModal";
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
    CRM Mapping
  </label>
);

const getLastWeek = () => {
  const date = new Date();
  date.setDate(date.getDate() - 7);
  date.setHours(0);
  date.setMinutes(0);
  date.setSeconds(0);
  return date;
};

const earliestDate = new Date(2021, 0, 1);
const today = new Date();

const CRMMapping = () => {
  const [formatErr, setFormatErr] = React.useState("pending");
  const [
    buttonCRMMappingExportStatus,
    setButtonCRMMappingExportStatus,
  ] = React.useState(BUTTON_STATE.STANDBY);
  const [buttonCRMMappingValidate, setButtonCRMMappingValidate] = React.useState(
    BUTTON_STATE.STANDBY
  );
  const [buttonUnmappedCRMDivisions, setButtonUnmappedCRMDivisions] = React.useState(
    BUTTON_STATE.STANDBY
  );
  const [isFileUploading, setIsFileUploading] = React.useState(false);
  const [startDate, setStartDate] = React.useState(getLastWeek());
  const [endDate, setEndDate] = React.useState(today);

  const formatErrorDismiss = () => {
    setFormatErr("pending");
  };

  const downloadCRMMappingExport = () => {
    console.log("Downloading CRMMapping");
    setButtonCRMMappingExportStatus(BUTTON_STATE.PROCESSING);
    API.getCRMMappingsExport()
      .then(() => setButtonCRMMappingExportStatus(BUTTON_STATE.PROCESS_STARTED))
      .then(async () => await sleep(2000))
      .then(() => setButtonCRMMappingExportStatus(BUTTON_STATE.STANDBY))
      .catch(async err => {
        console.error(`ERROR: ${err}`);
        setButtonCRMMappingExportStatus(BUTTON_STATE.PROCESS_FAILED);
        await sleep(2000);
        setButtonCRMMappingExportStatus(BUTTON_STATE.STANDBY);
      });
  };

  const validateCRMMappingImport = () => {
    console.log("Validating CRM import");
    setButtonCRMMappingValidate(BUTTON_STATE.PROCESSING);
    API.validateCRMMappings().then(async resp => {
      const processState = resp.data.status
        ? BUTTON_STATE.PROCESS_SUCCESS
        : BUTTON_STATE.PROCESS_FAILED;
      setButtonCRMMappingValidate(BUTTON_STATE.PROCESS_STARTED);
      await sleep(2000);
      if (processState === false) {
        setFormatErr("");
      } else {
        setFormatErr(resp.data.error);
      }
      setButtonCRMMappingValidate(processState);
      await sleep(2000);
      setButtonCRMMappingValidate(BUTTON_STATE.STANDBY);
    });
  };

  const emailUnmappedCRMDivisions = () => {
    console.log("Detecting unmapped CRM divisions");
    setButtonUnmappedCRMDivisions(BUTTON_STATE.PROCESS_STARTED);
    API.getUnmappedCRMDivisions(startDate, endDate)
      .then(async () => await sleep(2000))
      .then(() => setButtonUnmappedCRMDivisions(BUTTON_STATE.STANDBY))
      .catch(async err => {
        console.log(err);
        if (err.response.status === 400) {
          setButtonUnmappedCRMDivisions(BUTTON_STATE.DATE_ERROR);
        } else {
          setButtonUnmappedCRMDivisions(BUTTON_STATE.PROCESS_FAILED);
        }
        await sleep(2000);
        setButtonUnmappedCRMDivisions(BUTTON_STATE.STANDBY);
      });
  };

  return (
    <>
      <TitledBox title="Upload CRM Mapping">
        <Column>
          <span>
            <ul>
              <li>
                The import template must be an .xlsx, .xls, .xlsm. We will not be
                supporting .csv files.
              </li>
              <li>Upload one file at a time.</li>
              <li>
                <b> Required sheets: </b>
                Award Type, Business Arrangement, Contract Type, Division, Sector, Sole
                Source
              </li>
              <li>
                <b> Required columns for each sheet: </b>
                CRM Value, Tiering UI Value
              </li>
              <li>Please wait ~1 minute after uploading to process file.</li>
            </ul>
          </span>
          <br />
          <p>
            <b>Upload CRM Mapping: </b>
            Upload excel file with new CRM-Tiering mappings.
          </p>
          <p>
            <b>Export CRM Mapping: </b>
            Exports the current CRM-Tiering mappings.
          </p>
          <p>
            <b>Validate CRM Mapping: </b>
            Verify that current CRM-Tiering mapping file is correct.
          </p>
          <p>
            <b>Email Unmapped Divisions: </b>
            Emails a list of unmapped divisions in the given date range.
            <ul>
              <li>Note: Long date ranges will take a long time to process.</li>
              <li>Set the start date before the end date.</li>
            </ul>
          </p>
        </Column>
      </TitledBox>
      <FileUploader
        dropzoneId={"dropzonecrmmapping"}
        fileZoneMessage={DROPZONE_MSG}
        setUploading={setIsFileUploading}
        uploadUrl={api.TIERING.v1.UPDATE_CRM_MAPPINGS}
      />
      {formatErr !== "pending" ? (
        <FormatErrorModal
          visible={true}
          errString={formatErr}
          buttonOkAction={formatErrorDismiss}
        />
      ) : (
        <div></div>
      )}
      <br />
      <EqualColumns>
        <DownloadButton
          title="Export CRM Mapping"
          downloadButtonOnClick={downloadCRMMappingExport}
          status={buttonCRMMappingExportStatus}
          disabled={isFileUploading}
        />
        <DownloadButton
          title="Validate CRM Mapping"
          color="is-warning"
          downloadButtonOnClick={validateCRMMappingImport}
          status={buttonCRMMappingValidate}
          disabled={isFileUploading}
        />
      </EqualColumns>
      <Column>
        <DateRangePicker
          startDate={startDate}
          setStartDate={setStartDate}
          endDate={endDate}
          setEndDate={setEndDate}
          earliestDate={earliestDate}
          latestDate={today}
        />
      </Column>
      <DownloadButton
        title="Email Unmapped Divisions"
        color="is-info"
        downloadButtonOnClick={emailUnmappedCRMDivisions}
        status={buttonUnmappedCRMDivisions}
      />
    </>
  );
};

export default CRMMapping;
