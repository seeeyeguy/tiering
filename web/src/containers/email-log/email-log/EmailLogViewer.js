import React, { useState, useEffect } from "react";
import axios from "axios";

import {
  TitledBox,
  Columns,
  Column,
  EqualColumns,
} from "@pmo-common/react-components";
import DateRangePicker from "../../../components/DateRangePicker";
import { makeSelectOptions } from "../../../utils/fieldHelpers";
import { Select, InputField } from "../../../components/StyledComponents";
import EmailTable from "./EmailTable";
import * as API from "./api";
import DownloadButton from "./DownloadButton";
import { BUTTON_STATE } from "../../../components/Button";
import API_ENDPOINTS from "../../../utils/api";
import FileUploader, { disableButton } from "./FileUploader";

const getOneMonthAgo = () => {
  // This is used to set the startDateTime of the query.
  // Since the user cannot edit times in the web UI, we should
  // set the time here to 00:00:00 to cover the entirety of
  // the startDate time-wise.
  const date = new Date();
  date.setMonth(date.getMonth() - 1);
  date.setHours(0);
  date.setMinutes(0);
  date.setSeconds(0);
  return date;
};

const getMidnight = () => {
  // This is used to set the endDateTime of the query.
  // Since the user cannot edit times in the web UI, we should
  // set the time here to 23:59:59 to cover the entirety of
  // the endDate time-wise.
  const date = new Date();
  date.setHours(23);
  date.setMinutes(59);
  date.setSeconds(59);
  return date;
};

const sleep = ms => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

const EmailLogViewer = () => {
  // Filter options
  const [startDate, setStartDate] = useState(getOneMonthAgo());
  const [endDate, setEndDate] = useState(getMidnight());
  const [result, setResult] = useState("All");
  const [recipients, setRecipients] = useState("");
  const [projectName, setProjectName] = useState("");
  const [paNumber, setPaNumber] = useState("");
  const [emailType, setEmailType] = useState("All");

  const [signInEnabled, setSignInEnabled] = useState(false);

  // Button status
  const [buttonStatus, setButtonStatus] = useState(BUTTON_STATE.STANDBY);
  const [buttonExportAllStatus, setButtonExportAllStatus] = useState(
    BUTTON_STATE.STANDBY
  );
  const [buttonMissingStatus, setButtonMissingStatus] = useState(
    BUTTON_STATE.STANDBY
  );
  const [buttonPriorityExportStatus, setButtonPriorityExportStatus] = useState(
    BUTTON_STATE.STANDBY
  );
  const [buttonStrategicValidate, setButtonValidateStatus] = useState(
    BUTTON_STATE.STANDBY
  );
  const [isFileUploading, setIsFileUploading] = useState(
    false
  );
  // Emails to render
  const [emails, setEmails] = useState(null);

  // Are results loading?
  const [loading, setLoading] = useState(false);

  // Dropdown Option arrays
  const resultOptions = makeSelectOptions([
    "All",
    "Only Successes",
    "Only Failures",
  ]);

  const emailTypeOptions = makeSelectOptions([
    "All",
    "New from PIM",
    "New from CRM",
    "Request for Annual Update",
    "User Edit",
    "New Project Added",
  ]);

  // Update emails whenever filter options change
  useEffect(() => {
    setLoading(true);
    API.searchEmailLog(
      startDate,
      endDate,
      result,
      recipients,
      projectName,
      paNumber,
      emailType
    )
      .then(resp => setEmails(resp))
      .then(() => setLoading(false));
  }, [
    startDate,
    endDate,
    result,
    recipients,
    projectName,
    paNumber,
    emailType,
  ]);

  // OnClick function for button
  const downloadExcelExport = () => {
    setButtonStatus(BUTTON_STATE.PROCESSING);
    API.getEmailLogExport(
      startDate,
      endDate,
      result,
      recipients,
      projectName,
      paNumber,
      emailType
    )
      .then(() => setButtonStatus(BUTTON_STATE.DOWNLOAD_COMPLETE))
      .then(async () => await sleep(200))
      .then(() => setButtonStatus(BUTTON_STATE.STANDBY));
  };

  const downloadMissingExcelExport = () => {
    setButtonMissingStatus(BUTTON_STATE.PROCESSING);
    API.getMissingExport()
      .then(() => setButtonMissingStatus(BUTTON_STATE.DOWNLOAD_COMPLETE))
      .then(async () => await sleep(200))
      .then(() => setButtonMissingStatus(BUTTON_STATE.STANDBY));
  };

  const downloadCompleteExcelExport = async () => {
    setButtonExportAllStatus(BUTTON_STATE.PROCESSING);
    API.getCompleteExport();
    setButtonExportAllStatus(BUTTON_STATE.DOWNLOAD_COMPLETE);
    await sleep(200);
    setButtonExportAllStatus(BUTTON_STATE.STANDBY);
  };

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

  useEffect(() => {
    axios
      .get(API_ENDPOINTS.TIERING.v1.GET_MODE)
      .then(resp => resp.data)
      .then(resp => {
        setSignInEnabled(resp.sign_in === "true");
      });
  }, []);

  return (
    <>
      <TitledBox title="Set Filter Options">
        <Columns>
          <Column>
            <DateRangePicker
              startDate={startDate}
              setStartDate={setStartDate}
              endDate={endDate}
              setEndDate={setEndDate}
            />
          </Column>
          <Column>
            <Select
              title="Select Result"
              options={resultOptions}
              value={{ label: result, value: result }}
              onChange={opt => setResult(opt.value)}
              isClearable={false}
            />
          </Column>
        </Columns>
        <Columns>
          <Column>
            <InputField
              title="Project Name"
              value={projectName}
              onChange={e => setProjectName(e.target.value)}
              debounce={true}
            />
          </Column>
          <Column>
            <Select
              title="Select Email Type"
              options={emailTypeOptions}
              value={{ label: emailType, value: emailType }}
              onChange={opt => setEmailType(opt.value)}
              isClearable={false}
            />
          </Column>
        </Columns>
        <Columns>
          <Column>
            <InputField
              title="PA Number"
              value={paNumber}
              onChange={e => setPaNumber(e.target.value)}
              debounce={true}
            />
          </Column>
          <Column>
            <InputField
              title="Recipients"
              value={recipients}
              onChange={e => setRecipients(e.target.value)}
              debounce={true}
            />
          </Column>
        </Columns>
      </TitledBox>
      <TitledBox title="Upload Pursuit Priority">
        <div className="content">
          <span>
            <b>General Rules: </b>
            <ul>
              <li>
                The import template must be an .xlsx, .xls, .xlsm. We will not
                be supporting .csv files.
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
        </div>
      </TitledBox>
      <FileUploader setUploading={setIsFileUploading}/>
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
      <TitledBox
        title="Email Log"
        style={{ position: "relative", height: "39em" }}
      >
        <EmailTable emails={emails} loading={loading} />
        <div
          style={{
            position: "absolute",
            bottom: "1em",
            width: "100%",
          }}
        >
          <label className="label has-text-centered">
            {loading
              ? "Processing Query..."
              : emails
              ? emails["nResults"] <= 100
                ? `Found ${emails["nResults"]} results`
                : `Showing first 100 results / ${emails["nResults"]} total results`
              : "No results found!"}
          </label>
        </div>
      </TitledBox>
      <DownloadButton
        title="Export Complete Filtered Email Log as Excel File"
        downloadButtonOnClick={downloadExcelExport}
        status={buttonStatus}
      />
      <EqualColumns>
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

export default EmailLogViewer;
