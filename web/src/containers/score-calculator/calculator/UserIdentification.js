import React from "react";
import moment from "moment";
import { TitledBox } from "@pmo-common/react-components";

import {
  InputField,
  PulledRightItalics,
} from "../../../components/StyledComponents";

const UserIdentification = ({
  user,
  userOnChange,
  project,
  lastEditor,
  lastEditedAt,
  forceCreateNew,
}) => {
  return (
    <TitledBox title="User Identification">
      <InputField
        className={project && !user ? "is-invalid" : null}
        placeholder="Who are you?"
        value={user}
        onChange={userOnChange}
        disabled={!(project || forceCreateNew)}
      />

      {project ? (
        <PulledRightItalics>
          {lastEditor
            ? `Last edited by "${lastEditor}" ${moment(
                lastEditedAt
              ).calendar()}`
            : "New project"}
        </PulledRightItalics>
      ) : (
        <></>
      )}
    </TitledBox>
  );
};

export default UserIdentification;
