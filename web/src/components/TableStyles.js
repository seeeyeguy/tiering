import styled from "styled-components";

/**
 * These are based styles to give a table a `stealth` color header
 */
export default styled.div`
  --custom-header-height: ${props => props.headerHeight}

  flex-grow: 1;

  table {
    display: block;
    height: 100%;
    position: relative;
    background-color: var(--color-light-grey) !important;
    flex-grow: 1;

    /* Style the thead and any head cells */
    & > thead {
      border-right: 0.4em solid var(--color-stealth-light) !important;


      th {
        border-color: var(--color-stealth-light) !important;
        background-color: var(--color-stealth-light);
        color: var(--color-light-grey) !important;
        height: var(--custom-header-height);
        color: white !important;
      }
    }

    /* Styles for the body */
    & > tbody {
      height: calc(100% - var(--custom-header-height) - 1px);
      display: block;
      overflow-y: auto;
      overflow-x: visible;
      position: absolute;
      top: var(--custom-header-height);
      right: 0;
      left: 0;
      bottom: 0;
    }

    /* Styles for all rows, and non-head cells */
    tr {
      display: table;
      table-layout: fixed;
      width: 100%;
      background-color: white;
      font-size: 0.85em;

      &.is-selected {
        background-color: var(--color-data-blue) !important;
        color: var(--color-stealth) !important;

        & > td {
          border-color: var(--color-data-blue) !important;
        }
      }

      &:hover.is-selected {
        background-color: var(--color-data-blue-light) !important;
        color: var(--color-stealth) !important;

        & > td {
          border-color: var(--color-data-blue) !important;
        }
      }

      &:hover {
        background-color: var(--color-data-blue-light) !important;
        color: var(--color-stealth) !important;

        & > td {
          border-color: var(--color-light-grey-dark) !important;
        }
      }
    }
  }
`;
