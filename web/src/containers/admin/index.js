import React from "react";
import styled from "styled-components";
import { Accordion, Icon } from "semantic-ui-react";
import { PageBackground } from "@pmo-common/react-components";

import EmailLogViewer from "containers/admin/email-log/EmailLogViewer";
import IngestInformation from "containers/admin/ingest-information/IngestInformation";
import PursuitPriority from "containers/admin/pursuit-priority/PursuitPriority";
import TieringExports from "containers/admin/tiering-exports/TieringExports";
import CRMMapping from "containers/admin/crm-mapping/CRMMapping";
import PMEOMDMapping from "containers/admin/pmeomd-mapping/PMEOMDMapping";
import TierOverrideImport from "containers/admin/tier-override-import/TierOverrideImport";
import EmailSettings from "containers/admin/email-settings/EmailSettings";
import OrgDataTable from "containers/admin/org-data-table/OrgDataTable";

const StyledPageBackground = styled(PageBackground)`
  background-color: var(--color-light-grey-light) !important;
  padding: 1.25rem !important;
`;

export default function TieringLayout({ ...props }) {
  const [activeIndex, setActiveIndex] = React.useState(0);

  const setActiveTab = (_, titleProps) => {
    const { index } = titleProps;
    setActiveIndex(ai => (ai === index ? -1 : index));
  };

  return (
    <>
      <div>
        <StyledPageBackground className="box no-box-shadow">
          <Accordion fluid styled>
            {/* Tiering Exports */}
            <Accordion.Title
              active={activeIndex === 0}
              index={0}
              onClick={setActiveTab}
            >
              <Icon name="dropdown" />
              Tiering Exports
            </Accordion.Title>
            <Accordion.Content active={activeIndex === 0}>
              <TieringExports />
            </Accordion.Content>

            {/* Email Log */}
            <Accordion.Title
              active={activeIndex === 1}
              index={1}
              onClick={setActiveTab}
            >
              <Icon name="dropdown" />
              Email Log
            </Accordion.Title>
            <Accordion.Content active={activeIndex === 1}>
              <EmailLogViewer />
            </Accordion.Content>

            {/* Pursuit Priority */}
            <Accordion.Title
              active={activeIndex === 2}
              index={2}
              onClick={setActiveTab}
            >
              <Icon name="dropdown" />
              Pursuit Priority
            </Accordion.Title>
            <Accordion.Content active={activeIndex === 2}>
              <PursuitPriority />
            </Accordion.Content>

            {/* Ingest Information */}
            <Accordion.Title
              active={activeIndex === 3}
              index={3}
              onClick={setActiveTab}
            >
              <Icon name="dropdown" />
              Ingest Information
            </Accordion.Title>
            <Accordion.Content active={activeIndex === 3}>
              <IngestInformation />
            </Accordion.Content>

            {/* CRM Mapping */}
            <Accordion.Title
              active={activeIndex === 4}
              index={4}
              onClick={setActiveTab}
            >
              <Icon name="dropdown" />
              CRM Mapping
            </Accordion.Title>
            <Accordion.Content active={activeIndex == 4}>
              <CRMMapping />
            </Accordion.Content>

            {/* PMEOMD Mapping */}
            <Accordion.Title
              active={activeIndex === 5}
              index={5}
              onClick={setActiveTab}
            >
              <Icon name="dropdown" />
              PMEO Mapping
            </Accordion.Title>
            <Accordion.Content active={activeIndex == 5}>
              <PMEOMDMapping />
            </Accordion.Content>

            {/* Tier Override Import */}
            <Accordion.Title
              active={activeIndex === 6}
              index={6}
              onClick={setActiveTab}
            >
              <Icon name="dropdown" />
              Tier Override Import
            </Accordion.Title>
            <Accordion.Content active={activeIndex == 6}>
              <TierOverrideImport />
            </Accordion.Content>

            {/* Email Settings */}
            <Accordion.Title
              active={activeIndex === 7}
              index={7}
              onClick={setActiveTab}
            >
              <Icon name="dropdown" />
              Email Settings
            </Accordion.Title>
            <Accordion.Content active={activeIndex == 7}>
              <EmailSettings />
            </Accordion.Content>

            {/* Org Data Table */}
            <Accordion.Title
              active={activeIndex === 8}
              index={8}
              onClick={setActiveTab}
            >
              <Icon name="dropdown" />
              Org Data
            </Accordion.Title>
            <Accordion.Content active={activeIndex == 8}>
              <OrgDataTable />
            </Accordion.Content>
          </Accordion>
        </StyledPageBackground>
      </div>
    </>
  );
}
