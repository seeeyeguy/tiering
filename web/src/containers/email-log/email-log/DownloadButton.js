import React from "react";

import Button from "../../../components/Button";

const DownloadButton = ({ status, downloadButtonOnClick }) => {
  return (
    <Button
      status={status}
      style={{ marginBottom: "2.5rem", fontSize: "1.25em" }}
      onClick={() => downloadButtonOnClick()}
    >
      Export Complete Filtered Email Log as Excel File
    </Button>
  );
};

export default DownloadButton;
