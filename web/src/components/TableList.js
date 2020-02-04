import React from "react";
import ReactDOMServer from "react-dom/server";

import styled, { css } from "styled-components";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faQuestionCircle } from "@fortawesome/free-solid-svg-icons";
import Tippy from "@tippy.js/react";

const dimens = {
  headHeight: "28px",
};

/**
 * Styled subcomponents for the TableList table.
 */
const Table = {
  Table: styled.table`
    display: block;
    height: 100%;
    position: relative;
    background-color: var(--color-light-grey) !important;
  `,
  Head: styled.thead`
    display: block;
    border: none;
    height: ${dimens.headHeight};

    th,
    tr * {
      border: none;
    }
  `,
  HeadCell: styled.th`
    color: white !important;
    background-color: ${props => props.backgroundColor} !important;
    /* The below disabled selecting this text */
    -webkit-touch-callout: none; /* iOS Safari */
    -webkit-user-select: none; /* Safari */
    -khtml-user-select: none; /* Konqueror HTML */
    -moz-user-select: none; /* Old versions of Firefox */
    -ms-user-select: none; /* Internet Explorer/Edge */
    user-select: none; /* Non-prefixed version, currently
                                  supported by Chrome, Opera and Firefox */
  `,
  Body: styled.tbody`
    display: block;
    overflow-y: auto;
    overflow-x: visible;

    position: absolute;
    top: ${dimens.headHeight};
    bottom: 0;
  `,
  Row: styled.tr`
    display: table;
    table-layout: fixed;
    width: 100%;
    background-color: white;

    &.is-selected {
      background-color: ${props => props.activeColor} !important;
    }

    ${props =>
      props.isSelectable &&
      css`
        &:hover {
          background-color: var(--color-light-gray);

          svg {
            color: var(--color-medium-gray);
          }
        }
      `}
  `,
  Cell: styled.td`
    font-size: 80%;
    display: flex;
    justify-content: space-between;
    align-items: center;

    span {
      display: flex;
      align-items: center;
      user-select: none;
      word-break: break-word;
    }
  `,
  Icon: styled(FontAwesomeIcon)`
    align-self: center;
    margin: 4px;
  `,
};

const renderHint = (item, useAsyncHints, asyncHintFunction) => {
  if (item.hint) {
    return (
      <Tippy
        content={item.hint}
        animation="fade"
        placement="left-end"
        duration={0}
        delay={[0, 0]}
      >
        <span>
          <Table.Icon icon={faQuestionCircle} color="var(--color-light-gray)" />
        </span>
      </Tippy>
    );
  }
  if (useAsyncHints) {
    return (
      <Tippy
        content="Loading..."
        animation="fade"
        flipOnUpdate
        placement="left-start"
        duration={0}
        delay={[0, 0]}
        onShow={async instance => {
          const tooltip = await asyncHintFunction(item.text);
          instance.setContent(ReactDOMServer.renderToStaticMarkup(tooltip));
        }}
      >
        <span>
          <Table.Icon icon={faQuestionCircle} color="var(--color-light-gray)" />
        </span>
      </Tippy>
    );
  }

  return null;
};

type Props = {
  backgroundColor: string,
  title: string,
  items: {
    id: string,
    text: string,
    hint?: string,
  }[],
  selected?: Set<string>,
  onSelectCallback: (selection: SelectState) => any,
  useColorHighlight?: boolean,
};

/**
 * A generic list with a colored header and selectable rows.
 */
const TableList = ({
  backgroundColor,
  title,
  items,
  selected,
  onSelectCallback,
  useColorHighlight,
  useAsyncHints,
  asyncHintFunction,
  className,
}: Props) => {
  const selectable = onSelectCallback && true;

  // console.log("RENDER", title, "-- TableList", items.length);
  return (
    <Table.Table
      className={`table is-bordered is-narrow is-fullwidth ${className}`}
    >
      <Table.Head>
        <Table.Row>
          <Table.HeadCell
            className="has-text-centered"
            backgroundColor={backgroundColor}
          >
            {title}
          </Table.HeadCell>
        </Table.Row>
      </Table.Head>
      <Table.Body className="is-family-monospace has-text-weight-bold">
        {items.map(item => (
          <Table.Row
            key={item.id}
            onClick={selectable ? () => onSelectCallback(item.id) : undefined}
            className={
              selected.has(item.id) && useColorHighlight ? "is-selected" : ""
            }
            isSelectable={selectable}
            activeColor={backgroundColor}
          >
            <Table.Cell>
              <span>{item.text}</span>
              {renderHint(item, useAsyncHints, asyncHintFunction)}
            </Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table.Table>
  );
};

TableList.defaultProps = {
  selected: new Set(),
  useColorHighlight: true,
};

export default TableList;
