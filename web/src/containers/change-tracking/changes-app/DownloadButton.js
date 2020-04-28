import React from "react";

import Button from "../../../components/Button";
import { useChangeQuery } from "./context";
import * as API from "./api";

const DownloadButton = ({ status, downloadButtonOnClick }) => {
  const [state, setState] = useChangeQuery();
  const { startDate, endDate, queryType } = state;

  return (
    <Button
      status={status}
      style={{ marginBottom: "2.5rem", fontSize: "1.25em" }}
      onClick={() => downloadButtonOnClick()}
    >
      Export Complete Change Report as Excel File
    </Button>
  );
};

export default DownloadButton;
