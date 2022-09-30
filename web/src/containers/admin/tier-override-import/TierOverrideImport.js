import React from "react";
import { TitledBox, Column } from "@pmo-common/react-components";
import { BUTTON_STATE } from "components/Button";
import DownloadButton from "containers/admin/utils/components/DownloadButton";

import FileUploader from "containers/admin/utils/components/FileUploader";
import * as API from "containers/admin/utils/api";
import api from "utils/api";
import { sleep } from "containers/admin/utils/utils";

const DROPZONE_MSG = (
  // eslint-disable-next-line jsx-a11y/label-has-associated-control
  <label>
    Drag & Drop File Here
    <br />
    or Click to Upload
    <br />
    Tier Override
  </label>
);

const TierOverrideImport = () => {
  const [buttonTierOverrideValidate, setButtonTierOverrideValidate] = React.useState(
    BUTTON_STATE.STANDBY
  );

  const [isFileUploading, setIsFileUploading] = React.useState(false);

  // OnClick function for Pursuit Priorites validate button
  const validateTierOverrideImport = () => {
    setButtonTierOverrideValidate(BUTTON_STATE.PROCESSING);
    API.validateTierOverride().then(async resp => {
      const processState = resp.data.status
        ? BUTTON_STATE.PROCESS_SUCCESS
        : BUTTON_STATE.PROCESS_FAILED;
      setButtonTierOverrideValidate(BUTTON_STATE.PROCESS_STARTED);
      await sleep(2000);
      setButtonTierOverrideValidate(processState);
      await sleep(2000);
      setButtonTierOverrideValidate(BUTTON_STATE.STANDBY);
    });
  };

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
                PA Number, Proposed Tier, and Proposed Tier Justification.
              </li>
              <li>Please wait ~1 minute after uploading to process file.</li>
            </ul>
          </span>
          <br />
          <p>
            <b>Upload Tier Override: </b>
            Upload Excel file with Tier Override.
          </p>
          <p>
            <b>Validate Tier Override: </b>
            Verify that current Tier Override file is correct.
          </p>
        </Column>
      </TitledBox>
      <FileUploader
        dropzoneId={"dropzoneTierOverrideImport"}
        fileZoneMessage={DROPZONE_MSG}
        setUploading={setIsFileUploading}
        uploadUrl={api.SCORE_CALCULATOR.v1.TIER_OVERRIDE_IMPORT}
      />
      <br />
      <DownloadButton
        title="Validate Tier Override"
        color="is-warning"
        downloadButtonOnClick={validateTierOverrideImport}
        status={buttonTierOverrideValidate}
        disabled={isFileUploading}
      />
    </>
  );
};

export default TierOverrideImport;
