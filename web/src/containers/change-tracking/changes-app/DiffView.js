import React from "react";
import { EqualColumns, TitledBox } from "@pmo-common/react-components";

import { Select } from "../../../components/StyledComponents";


/**
 * This component provides a read-only view into a single project
 * version instance. It is used to generate a side-by-side diff
 * view in the Change Tracking UI.
 *
 * Parameters:
 * @param state : The state of the version to render.
 * @param diffs : Optional. Expect Array of strings, which
 *                represents keys to highlight as changed.
 */
const DiffView = ({ state, diffs }) => {
  return <div></div>;
};

export default DiffView;
