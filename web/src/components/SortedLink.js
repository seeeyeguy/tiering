import React from "react";
import styled from "styled-components";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faLongArrowAltDown,
  faLongArrowAltUp,
} from "@fortawesome/free-solid-svg-icons";

// Component to wrap the Load Project Column Headers
const SortLink = ({
  // eslint-disable-next-line no-unused-vars
  label,
  toSort,
  setSort,
  sortKeys,
  setSortedKeys,
  order,
  setOrder,
  title,
  setTitle,
  textRight,
}) => (
  <StyledSortHeader textRight={textRight}>
    <StyledSortLink
      textRight={textRight}
      onClick={() => {
        // set the parameters for sorting
        setSortedKeys(sortKeys);
        // activate the sorting
        setSort(true);
        // determine what order to sort, for each click alternate the sorting
        // unless another column is clicked.
        // If so, revert to default
        setOrder(!order || title !== label);
        // ensure the title is set to distinguish between columns
        setTitle(label);
      }}
    >
      {label}
      {/* If sorting is activated, parameters, and the title is correct, display active arrow */}
      {toSort && sortKeys.length && title === label ? (
        <StyledSortSymbols>
          {order ? (
            // Alphabetical
            <FontAwesomeIcon icon={faLongArrowAltUp} />
          ) : (
            // Inverse-Alphabetical
            <FontAwesomeIcon icon={faLongArrowAltDown} />
          )}
        </StyledSortSymbols>
      ) : (
        /* display nothing */
        <StyledSortSymbols />
      )}
    </StyledSortLink>
    {/* If sorting is activated, display cancel button to discard sorting */}
    {toSort && sortKeys.length && title === label && (
      <StyledClearSortLink onClick={() => setSort(false)}>
        &times;
      </StyledClearSortLink>
    )}
  </StyledSortHeader>
);

const StyledSortHeader = styled.div`
  display: flex;
  align-items: center;
  width: 100%;
  ${props =>
    props.textRight
      ? "justify-content: flex-end;"
      : "justify-content: flex-start;"}
`;

const StyledSortLink = styled.span`
  -webkit-user-select: none; /* Chrome/Safari */
  -moz-user-select: none; /* Firefox */
  -ms-user-select: none; /* IE10+ */
  cursor: pointer;
  display: flex;
  align-items: center;
  ${props =>
    props.textRight
      ? "justify-content: flex-end;"
      : "justify-content: flex-start;"}
`;

const StyledSortSymbols = styled.span`
  display: flex;
  flex-direction: column;
  height: 11px;
  align-items: flex-start;
  justify-content: space-between;
  margin-left: 5px;
  margin-top: -5px;
  font-size: 1.2em;
`;

const StyledClearSortLink = styled.a`
  &:hover {
    color: var(--color-data-blue);
  }

  color: var(--color-light-grey);
  margin-left: 6px;
  cursor: pointer;
`;

export default SortLink;
