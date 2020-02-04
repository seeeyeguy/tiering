/* eslint-disable react/jsx-props-no-spreading */

// The "jsx-props-no-spreading" rule was decided in this Github Issue
// here: https://github.com/yannickcr/eslint-plugin-react/issues/1094
//
// While it is a good general practice in many cases, we disable it
// here specifically so we can set other attributes on our columns.

import React from "react";

const Columns = ({ className, children, ...rest }) => (
  <div className={`columns ${className || ""}`} {...rest}>
    {children}
  </div>
);

const Column = ({ className, width, children, ...rest }) => {
  const widthClassName = width ? `is-${width}` : "";
  return (
    <div className={`column ${widthClassName} ${className || ""}`} {...rest}>
      {children}
    </div>
  );
};

const EqualColumns = ({ size, children, ...rest }) => (
  <Columns {...rest}>
    {children &&
      children.map((child, i) => (
        // eslint-disable-next-line react/no-array-index-key
        <Column width={size} key={`${i}`}>
          {child}
        </Column>
      ))}
  </Columns>
);

const UnequalColumns = ({ size, children, ...rest }) => (
  <Columns {...rest}>
    {children &&
      children.map((child, i) => (
        // eslint-disable-next-line react/no-array-index-key
        <Column width={size[i]} key={`${i}`}>
          {child}
        </Column>
      ))}
  </Columns>
);

export { Columns, Column, EqualColumns, UnequalColumns };
