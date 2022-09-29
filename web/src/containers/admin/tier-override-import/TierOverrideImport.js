import React from "react";
import { TitledBox, EqualColumns, Column } from "@pmo-common/react-components";

import { BUTTON_STATE } from "components/Button";
import FileUploader from "containers/admin/utils/components/FileUploader";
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
    Final Tier Override
  </label>
);

const TierOverrideImport = () => {
  const [buttonPriorityExportStatus, setButtonPriorityExportStatus] = React.useState(
    BUTTON_STATE.STANDBY
  );
  const [buttonStrategicValidate, setButtonValidateStatus] = React.useState(
    BUTTON_STATE.STANDBY
  );
  const [isFileUploading, setIsFileUploading] = React.useState(false);

  //   // OnClick function for Pursuit Priorites validate button
  //   const validateStrategicImport = () => {
  //     setButtonValidateStatus(BUTTON_STATE.PROCESSING);
  //     API.validateStrategicImportance().then(async resp => {
  //       const processState = resp.data.status
  //         ? BUTTON_STATE.PROCESS_SUCCESS
  //         : BUTTON_STATE.PROCESS_FAILED;
  //       setButtonValidateStatus(BUTTON_STATE.PROCESS_STARTED);
  //       await sleep(2000);
  //       setButtonValidateStatus(processState);
  //       await sleep(2000);
  //       setButtonValidateStatus(BUTTON_STATE.STANDBY);
  //     });
  //   };

  return (
    <>
      <TitledBox title="Upload Tier Override">
        <Column>
          <span>
            <b>General Rules: </b>
            <ul>
              <li>
                The import file must be an .xlsx, .xls, .xlsm. We will not be supporting
                .csv files.
              </li>
              <li>Upload one file at a time.</li>
              <li>
                <b> Required columns: </b>
                PA Number, Override Tier, and Override Justification.
              </li>
              <li>Please wait ~1 minute after uploading to process file.</li>
            </ul>
          </span>
          <br />
          <p>
            <b>Upload Tier Override: </b>
            Upload Excel file with new tier.
          </p>
        </Column>
      </TitledBox>
      <FileUploader
        dropzoneId={"dropzoneFinalTierOverride"}
        fileZoneMessage={DROPZONE_MSG}
        setUploading={setIsFileUploading}
        uploadUrl={api.SCORE_CALCULATOR.v1.TIER_OVERRIDE_IMPORT}
      />

      {/* <br />
      <EqualColumns>
        <DownloadButton
          title="Validate Strategic Importance"
          color="is-warning"
          downloadButtonOnClick={validateStrategicImport}
          status={buttonStrategicValidate}
          disabled={isFileUploading}
        />
      </EqualColumns> */}
    </>
  );
};

export default TierOverrideImport;
