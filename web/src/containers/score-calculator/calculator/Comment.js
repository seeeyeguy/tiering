import React from "react";
import { TextAreaField } from "../../../components/StyledComponents";

const CommentSection = ({ comments, CommentOnChange }) => {
  return (
    <div
      className="column"
      style={{ paddingLeft: 0, paddingTop: 0, paddingRight: 0 }}
    >
      <TextAreaField title="Project Comments" debounce="true">
        <TextField
          title="Comment"
          style={{ fontWeight: "bold" }}
          value={comments || ""}
          onChange={CommentOnChange}
        />
      </TextAreaField>
      )
    </div>
  );
};

export default CommentSection;
