import React from "react";
import { TitledBox } from "@pmo-common/react-components";
import { TextAreaField } from "../../../components/StyledComponents";

const ContractsManager = ({ comments, CommentOnChange }) => {
  return (
    <TitledBox
      title="Contracts Manager"
      className="column"
      style={{ paddingLeft: 0, paddingTop: 0, paddingRight: 0 }}
    >
      <TextAreaField
        debounce="true"
        value={comments || "Could not connect"}
        onChange={CommentOnChange}
      ></TextAreaField>
    </TitledBox>
  );
};

export default ContractsManager;
