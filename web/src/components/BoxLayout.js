import React from "react";
import styled from "styled-components";

/**
 * Prop type declaration for BoxLayout
 */
type Props = {
  children: React.Node,
};

const Box = styled.div`
  background-color: var(--color-light-grey-light);
  margin: 0;
`;

/**
 * Generic box with a background and a border.
 */
const BoxLayout = ({ children, className, ...rest }: Props) => {
  return (
    // eslint-disable-next-line react/jsx-props-no-spreading
    <Box className={`box no-box-shadow ${className}`} {...rest}>
      {children}
    </Box>
  );
};

export default BoxLayout;
