import React from "react";
import { Select } from "../../../components/StyledComponents";
import { useChangeQuery } from "./context";

const SelectSourceType = ({ queryType, setQueryType }) => {
  return (
    <Select
      title={"Source"}
      value={
        //last_edited_by
        queryType === "ALL_CHANGED"
          ? { label: "Show PIM and User Entered", value: "ALL_CHANGED" }
          : { label: "Show only User Entered", value: "ONLY_NEW" }
      }
      options={[
        { label: "Show PIM and User Entered", value: "ALL_CHANGED" },
        { label: "Show only User Entered", value: "ONLY_NEW" },
        { label: "Show only PIM", value: "ONLY_NEW" },
      ]}
      onChange={event => setQueryType(event.value)}
      isClearable={false}
    />
  );
};

export default SelectSourceType;
