import React from "react";
import { TitledBox } from "@pmo-common/react-components";
import { TextAreaField } from "../../../components/StyledComponents";

const CommentSection = ({ comments, CommentOnChange, commentType }) => {
  return (
    <TitledBox
      title={`${commentType} Comments`}
      className="column"
      style={{ paddingLeft: 0, paddingTop: 0, paddingRight: 0 }}
    >
      <TextAreaField
        id="comment_project_comments_box"
        debounce="true"
        value={comments || ""}
        onChange={CommentOnChange}
        data-testid="project_comment_box"
      ></TextAreaField>
    </TitledBox>
  );
};

export default CommentSection;
