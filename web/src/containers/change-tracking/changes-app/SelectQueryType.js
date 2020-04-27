import React from "react";
import { Select } from "../../../components/StyledComponents";
import { useChangeQuery } from "./context";

const SelectQueryType = ({ queryType, setQueryType }) => {
  return (
    <Select
      title={"Select Query Type"}
      value={
        queryType === "ALL_CHANGED"
          ? { label: "All Changed Programs", value: "ALL_CHANGED" }
          : { label: "Only New Programs", value: "ONLY_NEW" }
      }
      options={[
        { label: "All Changed Programs", value: "ALL_CHANGED" },
        { label: "Only New Programs", value: "ONLY_NEW" },
      ]}
      onChange={event => setQueryType(event.value)}
      isClearable={false}
    />
  );
};

export default SelectQueryType;
