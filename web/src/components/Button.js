import React from "react";
import styled from "styled-components";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck } from "@fortawesome/free-solid-svg-icons";

export const BUTTON_STATE = Object.freeze({
  PROCESSING: 0,
  SAVED: 1,
  UNDO_COMPLETE: 2,
  STANDBY: 3,
});

const StyledButton = styled.button`
  width: 100%;
  font-weight: bold;
  background-color: var(--color-light-grey);
  color: var(--color-stealth-light) !important;

  &:hover {
    background-color: var(--color-data-blue);
    color: var(--color-stealth-lighter) !important;
  }

  &.is-success,
  &.is-primary {
    color: var(--color-light-grey-light) !important;
  }
`;

const CenterChildren = styled.div`
  width: 100%;
  display: flex;
  justify-content: center; /* align horizontal */
`;

const Button = ({ children, status, ...rest }) => {
  switch (status) {
    case BUTTON_STATE.PROCESSING:
      return (
        <StyledButton className="button is-loading" {...rest} disabled>
          {children}
        </StyledButton>
      );
    case BUTTON_STATE.SAVED:
      return (
        <StyledButton className="button is-success" {...rest} disabled>
          <FontAwesomeIcon icon={faCheck} style={{ marginRight: "0.5rem" }} />
          Save Successful
        </StyledButton>
      );
    case BUTTON_STATE.UNDO_COMPLETE:
      return (
        <StyledButton className="button is-primary" {...rest} disabled>
          <FontAwesomeIcon icon={faCheck} style={{ marginRight: "0.5rem" }} />
          Reset Successful
        </StyledButton>
      );

    default:
      // case BUTTON_STATE.STANDBY
      return (
        <StyledButton className="button" {...rest}>
          {children}
        </StyledButton>
      );
  }
};

export default Button;
