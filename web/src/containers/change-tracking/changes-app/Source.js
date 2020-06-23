import React from "react";
import { Select } from "../../../components/StyledComponents";
import { useChangeQuery } from "./context";

const SelectSourceType = ({ queryType, setQueryType }) => {
  return (
    <Select
      title={"Source"}
      value={
        //last_edited_by
        queryType === "ALL"
          ? { label: "Show PIM and User Entered", value: "ALL" }
          : queryType === "USER"
          ? { label: "Show only User Entered", value: "USER" }
          : { label: "Show only PIM", value: "PIM" }
      }
      options={[
        { label: "Show PIM and User Entered", value: "ALL" },
        { label: "Show only User Entered", value: "USER" },
        { label: "Show only PIM", value: "PIM" },
      ]}
      onChange={event => setQueryType(event.value)}
      isClearable={false}
    />
  );
};

export default SelectSourceType;
