import React from "react";

import Button from "../../../components/Button";

const DownloadMissingButton = ({ status, downloadButtonOnClick }) => {
  return (
    <Button
      status={status}
      style={{ marginBottom: "2.5rem", fontSize: "1.25em" }}
      onClick={() => downloadButtonOnClick()}
    >
      Export Missing Program Managers and Contracts
    </Button>
  );
};

export default DownloadMissingButton;
