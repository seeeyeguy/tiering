import React from "react";
import styled from "styled-components";
import moment from "moment";
import { EqualColumns } from "@pmo-common/react-components";
import { Select, InputField, StyledTable } from "components/StyledComponents.js";
import { Checkbox } from "semantic-ui-react";
import * as API from "./api";

const DEFAULT_DISPLAY_COLS = [
  "Project Name",
  "PA Number",
  "Calculated Tier",
  "Final Tier",
  "Last Edited By",
  "Last Edit Date",
];

const ModalHeader = styled.header`
  align-content: center;
  text-align: center;
  p {
    label {
      padding-left: 0.5em;
    }
  }
`;

const Section = styled.section`
  min-height: 40rem;
`;

const Modal = styled.div`
  min-width: 90rem;
`;

const StyledCheckbox = styled(Checkbox)`
  font-weight: bold;
  z-index: 0;
`;

const Link = styled.a`
  color: var(--color-data-blue-darker) !important;
  &:hover {
    color: var(--color-data-blue) !important;
    text-decoration: underline;
  }
`;

const varNamesToHumanLegible = {
  pa_number: "PA Number",
  opportunity_id: "CRM ID",
  proj_description: "Project Name",
  bd_manager: "BD Manager",
  calculated_tier: "Calculated Tier",
  contracts_manager: "Contracts Manager",
  final_tier: "Final Tier",
  finance_manager: "Finance Manager",
  last_edited_by: "Last Edited By",
  mp: "Major Program",
  program_manager: "Program Manager",
};

const selectOptions = Object.keys(varNamesToHumanLegible).map(key => ({
  label: varNamesToHumanLegible[key],
  value: key,
}));

const SelectProjectModal = ({
  visible,
  buttonCancelAction,
  switchToCreateAction,
  searchType,
  setSearchType,
  searchTerm,
  setSearchTerm,
  setProject,
  projectLastEditedTime,
}) => {
  const query = searchTerm ? { [searchType]: searchTerm } : {};
  const [results, setResults] = React.useState([]);
  const [nResults, setNResults] = React.useState(0);
  const [onlyShowActive, setOnlyShowActive] = React.useState(true);

  React.useEffect(() => {
    API.searchProjects(query, onlyShowActive).then(data => {
      setResults(data.projects);
      setNResults(data.nResults);
    });
  }, [projectLastEditedTime, onlyShowActive]);

  const searchProjects = () => {
    API.searchProjects(query, onlyShowActive)
      .then(data => {
        setResults(data.projects);
        setNResults(data.nResults);
      })
      .catch(err => {
        console.warn(err);
      });
  };

  // Escape key closes modal
  const escFunction = React.useCallback(event => {
    if (event.keyCode === 27) {
      buttonCancelAction();
    }
  }, []);

  React.useEffect(() => {
    document.addEventListener("keydown", escFunction, false);

    return () => {
      document.removeEventListener("keydown", escFunction, false);
    };
  }, []);

  return (
    <div className={`modal ${visible ? "is-active" : ""}`}>
      <div className="modal-background"></div>
      <Modal className="modal-card">
        <ModalHeader className="modal-card-head">
          <p className="modal-card-title">
            <label>Search Projects</label>
          </p>

          <button
            id="selectprojectmodal_cancel_icon"
            className="delete"
            aria-label="close"
            onClick={buttonCancelAction}
            data-testid="select_project_modal_cancel_icon"
          />
        </ModalHeader>
        <Section className="modal-card-body">
          {/* Searching Controls */}
          <EqualColumns>
            <div data-testid="select_project_modal_filter">
              <Select
                id="selectprojectmodal_search_by_column"
                title="Search by Column"
                options={selectOptions}
                value={{
                  label: varNamesToHumanLegible[searchType],
                  value: searchType,
                }}
                isClearable={false}
                onChange={event => setSearchType(event.value)}
              />
            </div>
            <InputField
              id="selectprojectmodal_search_term"
              title="Search Term"
              onChange={event => {
                searchType === "last_edited_by"
                  ? setSearchTerm(event.target.value.replace(" ", "."))
                  : setSearchTerm(event.target.value);
              }}
              onKeyDown={event => event.key === "Enter" && searchProjects()}
              data-testid="select_project_modal_term"
            />
            <button
              id="selectprojectmodal_search_projects"
              className="button is-fullwidth"
              style={{ position: "relative", top: "29px" }}
              onClick={() => {
                searchProjects();
              }}
              data-testid="select_project_modal_search"
            >
              Search Projects
            </button>
          </EqualColumns>
          <StyledCheckbox
            label="Show only active projects"
            checked={onlyShowActive}
            onClick={() => {
              setOnlyShowActive(!onlyShowActive);
            }}
            toggle={true}
          />
          {/* Results Table */}
          <StyledTable>
            <br />
            <table
              id="selectprojectmodal_project_table"
              className="table"
              data-testid="select_project_modal_table"
            >
              <thead>
                <tr>
                  <th>Proj. Name</th>
                  <th>PA Number</th>
                  {!DEFAULT_DISPLAY_COLS.includes(
                    varNamesToHumanLegible[searchType]
                  ) ? (
                    <th>{varNamesToHumanLegible[searchType]}</th>
                  ) : (
                    <th>Calc. Tier</th>
                  )}
                  <th>Final Tier</th>
                  <th>Last Editor</th>
                  <th>Last Edit Date</th>
                </tr>
              </thead>
              <tbody>
                {results.map(row => (
                  <tr
                    key={row.id}
                    role="row"
                    onClick={() => {
                      setProject(row.id);
                      buttonCancelAction();
                    }}
                  >
                    <td>{row.proj_description}</td>
                    <td>{row.pa_number}</td>
                    {!DEFAULT_DISPLAY_COLS.includes(
                      varNamesToHumanLegible[searchType]
                    ) ? (
                      <td>{row[searchType]}</td>
                    ) : (
                      <td>{row["calculated_tier"]}</td>
                    )}
                    <td>{row.final_tier}</td>
                    {row.last_edited_by.length >= 1 ? (
                      <td>{row.last_edited_by.split("@")[0].replace(".", " ")}</td>
                    ) : (
                      <td>{row.last_edited_by}</td>
                    )}
                    <td>{moment(row.last_edited_at).calendar()}</td>
                  </tr>
                ))}
              </tbody>
              {results && results.length == 0 && (
                <tbody>
                  <tr style={{ textAlign: "center" }}>
                    <p style={{ fontSize: "20px" }}>No matches found</p>
                  </tr>
                </tbody>
              )}
            </table>
          </StyledTable>
        </Section>
        {/* Instructions for user */}
        <section
          className="modal-card-body has-text-centered"
          style={{ paddingTop: 0 }}
        >
          <label className="subtitle is-6">
            {results.length !== nResults
              ? `Displaying First ${results.length} Results / ${nResults} Total.`
              : `${results.length} Results`}
          </label>
          <br />
          <label className="subtitle is-5">Click a row to open that project</label>{" "}
          <br />
          <Link
            id="selectprojectmodal_switch"
            className="subtitle is-6"
            onClick={switchToCreateAction}
            data-testid="select_project_modal_switch"
          >
            Can't find your project? Click here to create it!
          </Link>
        </section>
        <footer className="modal-card-foot">
          {/* Cancel button, simply closes the modal without actually making any API calls */}
          <button
            id="selectprojectmodal_cancel_button"
            className="button is-fullwidth"
            onClick={buttonCancelAction}
            data-testid="select_project_modal_cancel"
          >
            Cancel
          </button>
        </footer>
      </Modal>
    </div>
  );
};

export default SelectProjectModal;
