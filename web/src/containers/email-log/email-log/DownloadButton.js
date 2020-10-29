import React from "react";

import Button from "../../../components/Button";

const DownloadButton = ({
  title,
  status,
  downloadButtonOnClick,
  color = null,
  ...rest
}) => {
  return (
    <Button
      status={status}
      style={{ marginBottom: "1rem", fontSize: "1.25em" }}
      onClick={() => downloadButtonOnClick()}
      color={color}
      {...rest}
    >
      {title}
    </Button>
  );
};

export default DownloadButton;
