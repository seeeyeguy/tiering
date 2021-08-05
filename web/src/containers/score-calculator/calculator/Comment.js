import React from "react";
import { TitledBox } from "@pmo-common/react-components";
import { TextAreaField } from "../../../components/StyledComponents";

const CommentSection = ({ comments, CommentOnChange }) => {
  return (
    <TitledBox
      title="Project Comments"
      className="column"
      style={{ paddingLeft: 0, paddingTop: 0, paddingRight: 0 }}
    >
      <TextAreaField
        debounce="true"
        value={comments || ""}
        onChange={CommentOnChange}
        data-testid="project_comment_box"
      ></TextAreaField>
    </TitledBox>
  );
};

export default CommentSection;
