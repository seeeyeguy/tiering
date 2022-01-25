import React from "react";
import { TitledBox, Columns, Column } from "@pmo-common/react-components";

import DateRangePicker from "components/DateRangePicker";
import { BUTTON_STATE } from "components/Button";
import { Select, InputField } from "components/StyledComponents";
import EmailTable from "containers/admin/email-log/EmailTable";
import * as API from "containers/admin/utils/api";
import DownloadButton from "containers/admin/utils/components/DownloadButton";
import { sleep } from "containers/admin/utils/utils";

import { makeSelectOptions } from "utils/fieldHelpers";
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

const EmailLogViewer = () => {
  // Filter options
  const [startDate, setStartDate] = React.useState(getOneMonthAgo());
  const [endDate, setEndDate] = React.useState(getMidnight());
  const [result, setResult] = React.useState("All");
  const [recipients, setRecipients] = React.useState("");
  const [projectName, setProjectName] = React.useState("");
  const [paNumber, setPaNumber] = React.useState("");
  const [emailType, setEmailType] = React.useState("All");

  // Button status
  const [buttonStatus, setButtonStatus] = React.useState(BUTTON_STATE.STANDBY);

  // Emails to render
  const [emails, setEmails] = React.useState(null);

  // Are results loading?
  const [loading, setLoading] = React.useState(false);

  // Dropdown Option arrays
  const resultOptions = makeSelectOptions(["All", "Only Successes", "Only Failures"]);

  const emailTypeOptions = makeSelectOptions([
    "All",
    "New from PIM",
    "New from CRM",
    "Request for Annual Update",
    "User Edit",
    "New Project Added",
  ]);

  // Update emails whenever filter options change
  React.useEffect(() => {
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
  }, [startDate, endDate, result, recipients, projectName, paNumber, emailType]);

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
              harvestable={0}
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
              harvestable={0}
            />
          </Column>
          <Column>
            <InputField
              title="Recipients"
              value={recipients}
              onChange={e => setRecipients(e.target.value)}
              debounce={true}
              harvestable={0}
            />
          </Column>
        </Columns>
      </TitledBox>

      <TitledBox title="Email Table" style={{ position: "relative", height: "39em" }}>
        <EmailTable emails={emails} loading={loading} />

        <div
          style={{
            position: "absolute",
            bottom: "0em",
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
    </>
  );
};

export default EmailLogViewer;
