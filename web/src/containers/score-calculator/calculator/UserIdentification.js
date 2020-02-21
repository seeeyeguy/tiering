import React from "react";
import moment from "moment";
import { TitledBox } from "@pmo-common/react-components";

import { InputField, PulledRightItalics } from "./StyledComponents";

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
        className={project && !user ? "is-invalid" : null}
        placeholder="Who are you?"
        value={user}
        onChange={userOnChange}
      />

      {project ? (
        <PulledRightItalics>
          Last edited by "{lastEditor}" {moment(lastEditedAt).calendar()}
        </PulledRightItalics>
      ) : (
        <></>
      )}
    </TitledBox>
  );
};

export default UserIdentification;
