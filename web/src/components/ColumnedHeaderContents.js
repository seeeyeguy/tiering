import React from "react";
import { UnequalColumns } from "./Columns";

export default function ColumnedHeaderContents({ components, ...rest }) {
  return <UnequalColumns {...rest}>{components}</UnequalColumns>;
}
