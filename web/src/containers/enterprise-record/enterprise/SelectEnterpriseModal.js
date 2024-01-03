import React from "react";
import styled from "styled-components";
import moment from "moment";
import { EqualColumns } from "@pmo-common/react-components";
import { Checkbox } from "semantic-ui-react";
import { Select, InputField, StyledTable } from "components/StyledComponents";
import * as API from "containers/enterprise-record/enterprise/api";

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

const enterpriseSearchTerms = {
  etr_name: "ETR Name",
  etr_number: "ETR ID",
  etr_tier: "ETR Tier",
  etr_last_edited_by: "Last Edited By",
};

const selectOptions = Object.keys(enterpriseSearchTerms).map(key => ({
  label: enterpriseSearchTerms[key],
  value: key,
}));

const SelectEnterpriseModal = ({
  visible,
  buttonCancelAction,
  switchToCreateAction,
  setEnterpriseRecord,
  setEtrDeleted,
  setDisableSaveAfterDelete,
}) => {
  const [searchType, setSearchType] = React.useState("etr_number");
  const [searchTerm, setSearchTerm] = React.useState("");
  const query = searchTerm ? { [searchType]: searchTerm } : {};
  const [results, setResults] = React.useState([]);
  const [nResults, setNResults] = React.useState(0);
  const [onlyShowActive, setOnlyShowActive] = React.useState(true);

  React.useEffect(() => {
    if (visible) {
      API.searchEnterpriseRecords(query, onlyShowActive).then(data => {
        setResults(data.records);
        setNResults(data.nResults);
      });
    }
  }, [visible, onlyShowActive]);

  const searchRecords = () => {
    API.searchEnterpriseRecords(query, onlyShowActive)
      .then(data => {
        setResults(data.records);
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
            <label>Search Enterprise Records</label>
          </p>

          <button
            id="selectetrmodal_cancel_icon"
            className="delete"
            aria-label="close"
            onClick={buttonCancelAction}
            data-testid="select_etr_modal_cancel_icon"
          />
        </ModalHeader>
        <Section className="modal-card-body">
          {/* Searching Controls */}
          <EqualColumns>
            <div data-testid="select_etr_modal_filter">
              <Select
                id="selectetrmodal_search_by_column"
                title="Search by Column"
                options={selectOptions}
                value={{
                  label: enterpriseSearchTerms[searchType],
                  value: searchType,
                }}
                isClearable={false}
                onChange={event => setSearchType(event.value)}
              />
            </div>
            <InputField
              id="selectetrmodal_search_term"
              title="Search Term"
              onChange={event => {
                searchType === "last_edited_by"
                  ? setSearchTerm(event.target.value.replace(" ", "."))
                  : setSearchTerm(event.target.value);
              }}
              onKeyDown={event => (event.key === "Enter" ? searchRecords() : "")}
              data-testid="select_etr_modal_term"
            />
            <button
              id="selectetrmodal_search_etrs"
              className="button is-fullwidth"
              style={{ position: "relative", top: "29px" }}
              onClick={() => {
                searchRecords();
              }}
              data-testid="select_etr_modal_search"
            >
              Search Enterprise Records
            </button>
          </EqualColumns>
          <StyledCheckbox
            label="Show only active enterprise records"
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
              id="selectetrmodal_etr_table"
              className="table"
              data-testid="select_etr_modal_table"
            >
              <thead>
                <tr>
                  <th>ETR Name</th>
                  <th>ETR ID</th>
                  <th>ETR Tier</th>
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
                      setEnterpriseRecord(row.id);
                      setEtrDeleted(false);
                      setDisableSaveAfterDelete(false);
                      buttonCancelAction();
                    }}
                  >
                    <td>{row.etr_name}</td>
                    <td>{row.etr_number}</td>
                    <td>{row.etr_tier}</td>
                    {row.etr_last_edited_by.length >= 1 ? (
                      <td>{row.etr_last_edited_by.split("@")[0].replace(".", " ")}</td>
                    ) : (
                      <td>{row.etr_last_edited_by}</td>
                    )}
                    <td>{moment(row.etr_last_edited_at).calendar()}</td>
                  </tr>
                ))}
              </tbody>
              {results && results.length == 0 && (
                <tbody>
                  <tr style={{ textAlign: "center" }}>
                    <td>
                      <p style={{ fontSize: "12px" }}>No matches found</p>
                    </td>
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
          <label className="subtitle is-5">
            Click a row to open that enterprise record
          </label>{" "}
          <br />
          <Link
            id="selectetrmodal_switch"
            className="subtitle is-6"
            onClick={switchToCreateAction}
            data-testid="select_etr_modal_switch"
          >
            Can't find your Enterprise Record? Click here to create it!
          </Link>
        </section>
        <footer className="modal-card-foot">
          {/* Cancel button, simply closes the modal without actually making any API calls */}
          <button
            id="selectetrmodal_cancel_button"
            className="button is-fullwidth"
            onClick={buttonCancelAction}
            data-testid="select_etr_modal_cancel"
          >
            Cancel
          </button>
        </footer>
      </Modal>
    </div>
  );
};

export default SelectEnterpriseModal;
