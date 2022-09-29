import React from "react";
import { TitledBox, Column } from "@pmo-common/react-components";

import FileUploader from "containers/admin/utils/components/FileUploader";

import api from "utils/api";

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
  const [isFileUploading, setIsFileUploading] = React.useState(false);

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
        </Column>
      </TitledBox>
      <FileUploader
        dropzoneId={"dropzoneTierOverrideImport"}
        fileZoneMessage={DROPZONE_MSG}
        setUploading={setIsFileUploading}
        uploadUrl={api.SCORE_CALCULATOR.v1.TIER_OVERRIDE_IMPORT}
      />
    </>
  );
};

export default TierOverrideImport;
