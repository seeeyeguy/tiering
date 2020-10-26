import React from "react";

import Button from "../../../components/Button";

const DownloadButton = ({
  title,
  status,
  downloadButtonOnClick,
  color = null,
}) => {
  return (
    <Button
      status={status}
      style={{ marginBottom: "1rem", fontSize: "1.25em" }}
      onClick={() => downloadButtonOnClick()}
      color={color}
    >
      {title}
    </Button>
  );
};

export default DownloadButton;
