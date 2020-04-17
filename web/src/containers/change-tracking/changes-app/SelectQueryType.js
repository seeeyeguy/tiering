import React from "react";
import { Select } from "../../../components/StyledComponents";
import { useChangeQuery } from "./context";

const SelectQueryType = () => {
  const [state, setState] = useChangeQuery();
  const { queryType } = state;
  const setQueryType = queryType => {
    console.log("Setting query type!");
    setState({ ...state, queryType });
  };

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
    />
  );
};

export default SelectQueryType;
