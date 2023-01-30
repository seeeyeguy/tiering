import React from "react";
import styled from "styled-components";
import PulseLoader from "react-spinners/PulseLoader";
import { Checkbox, Accordion, Icon } from "semantic-ui-react";
import { TitledBox, Column, EqualColumns } from "@pmo-common/react-components";

import { BUTTON_STATE } from "components/Button";
import WarningModal from "components/WarningModal.js";
import {
  Select,
  InputField,
  StyledTable,
  SelectTable,
} from "components/StyledComponents";
import * as API from "containers/admin/utils/api";
import { UpdatePIMFilterModal } from "containers/admin/ingest-information/UpdatePIMFilterModal";
import DownloadButton from "containers/admin/utils/components/DownloadButton";
import { sleep } from "containers/admin/utils/utils";

const NoFiltersFound = () => (
  <tr>
    <td colSpan={3}>
      <em>No filters found in the database.</em>
    </td>
  </tr>
);

const StyledButton = styled.button`
  margin: 0.25rem auto;
`;

const Centered = styled.div`
  position: relative;
  top: 45%;
  transform: translateY(-45%);
  text-align: center;
  color: var(--color-stealth);
  font-size: 2em;
`;

const StyledCheckbox = styled(Checkbox)`
  font-weight: bold;
  margin-bottom: 25px;
  margin-top: 15px;
  z-index: 0;
`;

const options = [
  { value: "Valid Segments", label: "Valid Segments" },
  { value: "Valid Contract Types", label: "Valid Contract Types" },
  { value: "Invalid PA strings", label: "Invalid PA strings" },
  { value: "Special Invalid PA strings", label: "Special Invalid PA strings" },
  { value: "Invalid Divisions", label: "Invalid Divisions" },
  { value: "Invalid Sectors", label: "Invalid Sectors" },
];

const IngestInformation = () => {
  const [loading, setLoading] = React.useState(false);
  const [stats, setStats] = React.useState(null);
  // Background color for the Number of Days Since Last Ingest column
  const [bgColor, setBGColor] = React.useState("");
  const [buttonAddPimFilter, setButtonAddPimFilter] = React.useState(
    BUTTON_STATE.STANDBY
  );
  const [pimFilter, setPimFilter] = React.useState("Valid Segments");
  const [pimFilterValue, setPimFilterValue] = React.useState("");
  const [pimFilters, setPimFilters] = React.useState([]);
  const [usePimFilters, setUsePimFilters] = React.useState([]);
  const [renderUpdateModal, setRenderUpdateModal] = React.useState(false);
  const [renderDeleteModal, setRenderDeleteModal] = React.useState(false);
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [updateIndex, setUpdateIndex] = React.useState(null);
  const [deleteIndex, setDeleteIndex] = React.useState(null);

  const setActiveTab = (_, titleProps) => {
    const { index } = titleProps;
    setActiveIndex(ai => (ai === index ? -1 : index));
  };

  React.useEffect(() => {
    setLoading(true);
    API.getPIMIngestStats()
      .then(data => {
        console.log(data);
        if (
          data &&
          data.numIngested !== null &&
          data.numDays !== null &&
          data.ingestDate !== null
        ) {
          setStats({ ...data });

          // Get the number of days since the last ingest
          // ocurred to determine the background color for the cell
          const numberOfDays = data.numDays;

          // Set default color to light green
          let color = "var(--color-success-lightish)";

          // If the number of days is between 4 and 7 days then
          // the color will be set to a yellow color
          if (numberOfDays >= 4 && numberOfDays <= 7) {
            color = "var(--color-highlight-lightish)";
          }
          // If the number of days exceeds 7 days then the color will
          // be set to red
          else if (numberOfDays > 7) {
            color = "var(--color-vibrant-red-lightest)";
          }

          setBGColor(color);
        }
      })
      .catch(err => {
        console.log(err);
      })
      .finally(() => setLoading(false));
  }, []);

  React.useEffect(() => {
    API.getPIMFilters().then(data => {
      if (data) {
        const pimFilters = data.map(filter => ({
          id: filter.id,
          pimFilter: filter.pim_filter,
          pimFilterValue: filter.pim_filter_value,
        }));

        setPimFilters(filter => [...filter, ...pimFilters]);
      }
    });
  }, []);

  React.useEffect(() => {
    API.getUsePIMFilters().then(data => {
      if (data) {
        const usePimFilters = data.map(useFilter => ({
          id: useFilter.id,
          pimFilter: useFilter.pim_filter,
          usePimFilter: useFilter.use_pim_filter,
        }));

        setUsePimFilters(useFilters => [...useFilters, ...usePimFilters]);
        usePimFilters.filter(useFilter => useFilter.pimFilter === data.pimFilter);
      }
    });
  }, []);

  const updatedUsePimFilters = (
    currentUseFilters,
    useFilterId,
    pimFilter,
    usePimFilter
  ) => {
    return currentUseFilters.map(useFilter => {
      if (useFilter.id === useFilterId) {
        return {
          id: useFilterId,
          pimFilter: pimFilter,
          usePimFilter: usePimFilter,
        };
      }
      return useFilter;
    });
  };

  const updateUsePimFilter = (id, pimFilter, usePimFilter) => {
    API.updateUsePIMFilter(id, pimFilter, usePimFilter).then(data => {
      if (data.id) {
        const currentUseFilters = [...usePimFilters];
        const newUseFilters = updatedUsePimFilters(
          currentUseFilters,
          data.id,
          data.pimFilter,
          data.usePimFilter
        );
        setUsePimFilters(newUseFilters);
      }
    });
  };

  const updatedPimFilters = (
    action,
    currentFilters,
    filterId,
    pimFilter,
    pimFilterValue
  ) => {
    if (action === "ADD") {
      return [
        {
          id: filterId,
          pimFilter: pimFilter,
          pimFilterValue: pimFilterValue,
        },
        ...currentFilters,
      ];
    }
    if (action === "UPDATE") {
      return currentFilters.map(filter => {
        if (filter.id === filterId) {
          return {
            id: filterId,
            pimFilter: pimFilter,
            pimFilterValue: pimFilterValue,
          };
        }
        return filter;
      });
    }
    if (action === "DELETE") {
      return currentFilters.filter(filter => filter.id !== filterId);
    }
  };

  const upsertPimFilter = (id, pimFilter, pimFilterValue, deleteFilter, action) => {
    API.upsertPIMFilter(id, pimFilter, pimFilterValue, deleteFilter)
      .then(async data => {
        if (data.id) {
          const currentFilters = [...pimFilters];
          const newPimFilters = updatedPimFilters(
            action,
            currentFilters,
            data.id,
            data.pimFilter,
            data.pimFilterValue
          );
          setPimFilters(newPimFilters);
        }
        if (action === "ADD") {
          setButtonAddPimFilter(BUTTON_STATE.PROCESS_SUCCESS);
          await sleep(2000);
          setButtonAddPimFilter(BUTTON_STATE.STANDBY);
        }
      })
      .catch(async () => {
        if (action === "ADD") {
          setButtonAddPimFilter(BUTTON_STATE.PROCESS_FAILED);
          await sleep(2000);
          setButtonAddPimFilter(BUTTON_STATE.STANDBY);
        }
      });
  };

  const addPimFilter = () => {
    if (pimFilter && pimFilterValue) {
      upsertPimFilter(null, pimFilter, pimFilterValue, false, "ADD");
    }
  };

  const updatePimFilter = (filterId, pimFilter, pimFilterValue) => {
    if (filterId && pimFilter && pimFilterValue) {
      upsertPimFilter(filterId, pimFilter, pimFilterValue, false, "UPDATE");
    }
  };

  const deletePimFilter = filterId => {
    if (filterId) {
      upsertPimFilter(filterId, pimFilter, pimFilterValue, true, "DELETE");
    }
  };

  const renderRows = filters => {
    if (filters?.length === 0) {
      return <NoFiltersFound />;
    }
    return filters.map((filter, i) => {
      return (
        <tr key={i}>
          <td>{filter.pimFilterValue}</td>
          <td>
            {filter.pimFilter != "Invalid Formats" ? (
              <>
                <StyledButton
                  className="button is-small"
                  onClick={() => {
                    setRenderUpdateModal(true);
                    setUpdateIndex(i);
                  }}
                >
                  Update
                </StyledButton>
                <span> </span>
                <StyledButton
                  className="button is-small is-danger"
                  onClick={() => {
                    setRenderDeleteModal(true);
                    setDeleteIndex(i);
                  }}
                >
                  Delete
                </StyledButton>
              </>
            ) : (
              <></>
            )}
            {renderUpdateModal && (
              <UpdatePIMFilterModal
                filterId={filter.id}
                pimFilter={filter.pimFilter}
                pimFilterValue={filter.pimFilterValue}
                visible={updateIndex === i}
                updateAction={(filterId, pimFilter, pimFilterValue) => {
                  updatePimFilter(filterId, pimFilter, pimFilterValue);
                  setUpdateIndex(null);
                }}
                buttonCancelAction={() => {
                  setRenderUpdateModal(false);
                  setUpdateIndex(null);
                }}
              />
            )}
            {renderDeleteModal && (
              <WarningModal
                toDelete={filter.pimFilterValue || ""}
                warningText="Confirm Filter Deletion"
                visible={deleteIndex == i}
                deleteAction={() => {
                  deletePimFilter(filter.id);
                  setDeleteIndex(null);
                }}
                buttonCancelAction={() => {
                  setRenderDeleteModal(false);
                  setDeleteIndex(null);
                }}
              />
            )}
          </td>
        </tr>
      );
    });
  };

  const renderCheckbox = usePimFilter => {
    return usePimFilter.map(filter => {
      return (
        <StyledCheckbox
          label={`Use ${filter.pimFilter} Filter`}
          checked={filter.usePimFilter}
          onClick={() => {
            filter.usePimFilter = !filter.usePimFilter;
            updateUsePimFilter(filter.id, filter.pimFilter, filter.usePimFilter);
          }}
          toggle={true}
        />
      );
    });
  };

  const renderTable = pimFilter => {
    return (
      <>
        {renderCheckbox(
          usePimFilters.filter(useFilter => useFilter.pimFilter === pimFilter)
        )}
        <SelectTable>
          <thead>
            <tr>
              <th>PIM Filter</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody style={{ maxHeight: "800px" }}>
            {renderRows(pimFilters.filter(filter => filter.pimFilter === pimFilter))}
          </tbody>
        </SelectTable>
      </>
    );
  };

  return (
    <>
      <TitledBox
        title="PIM Ingest Information"
        style={{ position: "relative", height: "28em" }}
      >
        <Column>
          <ul>
            <li>
              <p>
                <b>Last Ingest Date: </b>
                The most recent date where at least 1 project was ingested from PIM.
                <br />
                Note: This date is not the most recent date where the PIM ingest job was
                ran by the application.
              </p>
            </li>
            <li>
              <p>
                <b>Number of Projects: </b>
                Represents the total amount of projects that were ingested from PIM on
                the Last Ingest Date.
              </p>
            </li>
            <li>
              <p>
                <b>Number of Days Since Last Ingest: </b>
                Represents the amount of days between today and the Last Ingest date
                <br />
                Note:This field has the following color code:
                <b>
                  <ul>
                    <li>Green: Number of Days Since Last Ingest {"<"} 4 days</li>
                    <li>
                      Yellow: 4 {"<="} Number of Days Since Last Ingest {"<="} 7 days
                    </li>
                    <li>Red: Number of Days Since Last Ingest {">"} 7 days</li>
                  </ul>
                </b>
              </p>
            </li>
          </ul>
        </Column>
        <StyledTable style={{ flexGrow: 0, maxHeight: 1 }}>
          <table className="table" style={{ height: "50%", flexGrow: 0 }}>
            <thead>
              <tr>
                <th style={{ fontSize: "15px" }}>Last Ingest Date</th>
                <th style={{ fontSize: "15px" }}>Number of Projects Ingested</th>
                <th style={{ fontSize: "15px" }}>Number of Days Since Last Ingest</th>
              </tr>
            </thead>

            <tbody style={{ height: "3em" }}>
              {loading && (
                <tr>
                  <td>
                    <Centered>
                      <PulseLoader
                        size={25}
                        margin={7}
                        color={"var(--color-stealth-lighter)"}
                        loading={true}
                      />
                    </Centered>
                  </td>
                </tr>
              )}
              {stats === null ? (
                <tr style={{ textAlign: "center" }}>
                  <td />
                  <td>
                    <p style={{ fontSize: "20px" }}>No ingest data found</p>
                  </td>
                  <td />
                </tr>
              ) : (
                <tr>
                  <td style={{ fontSize: "20px" }}>
                    <b>{stats?.ingestDate}</b>
                  </td>
                  <td style={{ fontSize: "20px" }}>
                    <b>{stats?.numIngested}</b>
                  </td>
                  <td style={{ backgroundColor: bgColor, fontSize: "20px" }}>
                    <b>{stats?.numDays}</b>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </StyledTable>
      </TitledBox>
      <TitledBox title="PIM Filter Table">
        <Column>
          <span>
            <b>PIM Filters: </b>
            <ul>
              <li>
                To add a new PIM Filter, fill out the Filter and Filter Value fields.
                Then press the "Add PIM Filter" button.
              </li>
              <li>
                To edit a PIM Filter, press the "Update" button next to a filter, fill
                out all fields and confirm changes.
              </li>
              <li>
                To delete a PIM Filter, press the "Delete" button next to the filter and
                confirm deletion.
              </li>
              <ul>
                <li>
                  <p>
                    <b>Valid Segments: </b>
                    If ingested program's segment is not in this list, the program is
                    filtered out.
                  </p>
                </li>
                <li>
                  <p>
                    <b>Valid Contract Types: </b>
                    If ingested program's contract type is not in this list, the program
                    is filtered out.
                  </p>
                </li>
                <li>
                  <p>
                    <b>Invalid PA strings: </b>
                    If ingested program's PA Number contains any string in this list,
                    the program is filtered out.
                  </p>
                </li>
                <li>
                  <p>
                    <b>Special Invalid PA strings: </b>
                    If ingested program's PA Number contains any string in this list,
                    the program is filtered out, unless the PA Number is specifically 4
                    or 5 characters long.
                  </p>
                </li>
                <li>
                  <p>
                    <b>Invalid Division strings: </b>
                    If ingested program's division contains any string in this list, the
                    program is filtered out.
                  </p>
                </li>
                <li>
                  <p>
                    <b>Invalid Sectors: </b>
                    If ingested program's sector is in this list, the program is
                    filtered out.
                  </p>
                </li>
                <li>
                  <p>
                    <b>Invalid Formats: </b>
                    Adding/Updating/Deleting a filter for Invalid Formats is not allowed
                    since it uses regular expressions and needs to be tested before it
                    is implemented. However, turning this filter on or off works.
                  </p>
                </li>
              </ul>
            </ul>
          </span>
        </Column>
        <EqualColumns>
          <Select
            title={"Filter"}
            value={{ value: pimFilter, label: pimFilter }}
            onChange={opt => {
              setPimFilter(opt.value);
            }}
            options={options}
            isClearable={false}
          />
          <InputField
            title="Filter Value"
            value={pimFilterValue}
            onChange={e => {
              setPimFilterValue(e.target.value);
            }}
            placeholder="Enter Filter Value"
            debounceTimeout={200}
            debounce
            haverstable={0}
          />
          <DownloadButton
            title="Add PIM Filter"
            style={{ marginTop: "1.25rem", fontSize: "1.25em" }}
            onClick={() => {
              addPimFilter();
              setPimFilterValue("");
            }}
            disabled={!pimFilter || !pimFilterValue}
            status={buttonAddPimFilter}
          />
        </EqualColumns>
        <Accordion fluid styled>
          <Accordion.Title active={activeIndex === 0} index={0} onClick={setActiveTab}>
            <Icon name="dropdown" />
            Valid Segments
          </Accordion.Title>
          <Accordion.Content active={activeIndex === 0}>
            {renderTable("Valid Segments")}
          </Accordion.Content>

          <Accordion.Title active={activeIndex === 1} index={1} onClick={setActiveTab}>
            <Icon name="dropdown" />
            Valid Contract Types
          </Accordion.Title>
          <Accordion.Content active={activeIndex === 1}>
            {renderTable("Valid Contract Types")}
          </Accordion.Content>

          <Accordion.Title active={activeIndex === 2} index={2} onClick={setActiveTab}>
            <Icon name="dropdown" />
            Invalid PA strings
          </Accordion.Title>
          <Accordion.Content active={activeIndex === 2}>
            {renderTable("Invalid PA strings")}
          </Accordion.Content>

          <Accordion.Title active={activeIndex === 3} index={3} onClick={setActiveTab}>
            <Icon name="dropdown" />
            Special Invalid PA strings
          </Accordion.Title>
          <Accordion.Content active={activeIndex === 3}>
            {renderTable("Special Invalid PA strings")}
          </Accordion.Content>

          <Accordion.Title active={activeIndex === 4} index={4} onClick={setActiveTab}>
            <Icon name="dropdown" />
            Invalid Divison strings
          </Accordion.Title>
          <Accordion.Content active={activeIndex === 4}>
            {renderTable("Invalid Divisions")}
          </Accordion.Content>

          <Accordion.Title active={activeIndex === 5} index={5} onClick={setActiveTab}>
            <Icon name="dropdown" />
            Invalid Sectors
          </Accordion.Title>
          <Accordion.Content active={activeIndex === 5}>
            {renderTable("Invalid Sectors")}
          </Accordion.Content>

          <Accordion.Title active={activeIndex === 6} index={6} onClick={setActiveTab}>
            <Icon name="dropdown" />
            Invalid Formats
          </Accordion.Title>
          <Accordion.Content active={activeIndex === 6}>
            {renderTable("Invalid Formats")}
          </Accordion.Content>
        </Accordion>
      </TitledBox>
    </>
  );
};

export default IngestInformation;
