import React from "react";
import styled from "styled-components";

const dimens = {
  boxPadding: "0.75rem",
};

/**
 * Subcomponents for the title and box
 */
const Styled = {
  BoxHeading: styled.h1`
    margin-bottom: ${dimens.boxPadding} !important;
    color: var(--color-stealth);
    margin-bottom: 5px !important;
  `,
  HR: styled.hr`
    margin: 0 0 ${dimens.boxPadding};
    background-color: var(--color-vibrant-red);
    height: 1px;
    margin-bottom: 15px !important;
    /* padding-top 1px prevents hr from sometimes being hidden
      when BoxHeading overlaps (why does this happen?) */
    padding-top: 1px;
  `,
  ColumnBox: styled.div`
    padding: ${dimens.boxPadding};
    border: 1px solid var(--color-light-grey);
  `,
};

/**
 * Prop type definition for the box
 */
type Props = {
  title: string,
  children: React.Node,
};

/**
 * Generic box which has a title, HR, and content.
 */
const TitledBox = ({ title, children, className, ...rest }: Props) => {
  return (
    <Styled.ColumnBox className={`box no-box-shadow ${className}`} {...rest}>
      <Styled.BoxHeading className="title is-6">{title}</Styled.BoxHeading>
      <Styled.HR />
      {children}
    </Styled.ColumnBox>
  );
};

export default TitledBox;
