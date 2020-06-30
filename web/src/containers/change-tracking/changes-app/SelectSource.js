import React from "react";
import { Select } from "../../../components/StyledComponents";

const SelectSource = ({ source, setSource }) => {
  return (
    <Select
      title={"Source"}
      value={
        //last_edited_by
        source === "ALL"
          ? { label: "Show PIM and User Entered", value: "ALL" }
          : source === "USER"
          ? { label: "Show only User Entered", value: "USER" }
          : { label: "Show only PIM", value: "PIM" }
      }
      options={[
        { label: "Show PIM and User Entered", value: "ALL" },
        { label: "Show only User Entered", value: "USER" },
        { label: "Show only PIM", value: "PIM" },
      ]}
      onChange={event => setSource(event.value)}
      isClearable={false}
    />
  );
};

export default SelectSource;
