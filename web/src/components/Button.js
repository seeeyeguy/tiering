import React from "react";
import styled from "styled-components";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCheck,
  faFileDownload,
  faMinusCircle,
} from "@fortawesome/free-solid-svg-icons";

export const BUTTON_STATE = Object.freeze({
  PROCESSING: 0,
  SAVED: 1,
  UNDO_COMPLETE: 2,
  STANDBY: 3,
  DOWNLOAD_COMPLETE: 4,
  PROCESS_STARTED: 5,
  PROCESS_FAILED: 6,
  PROCESS_SUCCESS: 7,
  DATE_ERROR: 8,
});

const StyledButton = styled.button`
  width: 100%;
  font-weight: bold;

  &.is-success,
  &.is-primary {
    color: var(--color-light-grey-light) !important;
  }
`;

const StyledIcon = styled(FontAwesomeIcon)`
  margin-right: 0.5rem;
`;

const CenterChildren = styled.div`
  width: 100%;
  display: flex;
  justify-content: center; /* align horizontal */
`;

const Button = ({ children, status, color = null, ...rest }) => {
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
          <StyledIcon icon={faCheck} />
          Save Successful
        </StyledButton>
      );
    case BUTTON_STATE.UNDO_COMPLETE:
      return (
        <StyledButton className="button is-primary" {...rest} disabled>
          <StyledIcon icon={faCheck} />
          Reset Successful
        </StyledButton>
      );
    case BUTTON_STATE.DOWNLOAD_COMPLETE:
      return (
        <StyledButton className="button is-success" {...rest} disabled>
          <StyledIcon icon={faFileDownload} />
          File Downloading
        </StyledButton>
      );
    case BUTTON_STATE.PROCESS_STARTED:
      return (
        <StyledButton className="button is-success" {...rest} disabled>
          <StyledIcon icon={faFileDownload} />
          Process started, please allow time to finish
        </StyledButton>
      );
    case BUTTON_STATE.PROCESS_FAILED:
      return (
        <StyledButton className="button is-danger" {...rest} disabled>
          <StyledIcon icon={faFileDownload} />
          Process failed
        </StyledButton>
      );
    case BUTTON_STATE.PROCESS_SUCCESS:
      return (
        <StyledButton className="button is-success" {...rest} disabled>
          <StyledIcon icon={faCheck} />
          Process Successful
        </StyledButton>
      );
    case BUTTON_STATE.DATE_ERROR:
      return (
        <StyledButton className="button is-danger" {...rest} disabled>
          <StyledIcon icon={faMinusCircle} />
          Error with date range
        </StyledButton>
      );

    default:
      // case BUTTON_STATE.STANDBY
      return (
        <StyledButton className={`button ${color || "is-primary"}`} {...rest}>
          {children}
        </StyledButton>
      );
  }
};

export default Button;
