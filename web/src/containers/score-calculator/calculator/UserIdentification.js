import React from "react";
import moment from "moment";
import { TitledBox } from "@pmo-common/react-components";

import { InputField, PulledRightItalics } from "../../../components/StyledComponents";

const UserIdentification = ({
  user,
  userOnChange,
  project,
  lastEditor,
  lastEditedAt,
}) => {
  return (
    <TitledBox title="User Identification">
      <InputField
        id="useridentification_user"
        className={project && !user ? "is-invalid" : null}
        placeholder="Who are you?"
        value={user}
        onChange={userOnChange}
        disabled
        data-testid="user_input_field"
      />

      {project ? (
        <PulledRightItalics data-testid="user_editor_field">
          {lastEditor
            ? `Last edited by "${lastEditor}" ${moment(lastEditedAt).calendar()}`
            : "New project"}
        </PulledRightItalics>
      ) : (
        <></>
      )}
    </TitledBox>
  );
};

export default UserIdentification;
