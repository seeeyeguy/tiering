import React from "react";
import styled from "styled-components";
import { SelectField } from "@pmo-common/react-components";
import VirtualizedSelectField from "react-select-virtualized";

export const Select = styled(SelectField)`
  & > * {
    border-radius: 0 !important;
  }
`;

export const StyledVirtualizedSelect = styled(VirtualizedSelectField)`
  & > * {
    border-radius: 0 !important;
  }
`;

function FieldWrapper({ title, isHorizontal = false, children }) {
  return (
    <div className={`field ${isHorizontal ? "is-horizontal" : ""}`}>
      {/* eslint-disable-next-line jsx-a11y/label-has-associated-control */}
      <label className="label">{title}</label>
      <div className="control is-fullwidth">{children}</div>
    </div>
  );
}

export const VirtualizedSelect = ({ title, ...rest }) => {
  return (
    <FieldWrapper title={title}>
      <StyledVirtualizedSelect {...rest} />
    </FieldWrapper>
  );
};
