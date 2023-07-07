import React from "react";
import styled from "styled-components";
import { Accordion, Icon } from "semantic-ui-react";
import { PageBackground } from "@pmo-common/react-components";

import ChangeAppRoot from "containers/reports/changes-app/ChangeAppRoot.js";
import { ChangeQueryProvider } from "containers/reports/changes-app/context.js";
import TieringExports from "containers/reports/tiering-exports/TieringExports";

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
    <StyledPageBackground className="box no-box-shadow">
      <Accordion fluid styled>
        {/* Tiering Reports */}
        <Accordion.Title active={activeIndex === 0} index={0} onClick={setActiveTab}>
          <Icon name="dropdown" />
          Tiering Reports
        </Accordion.Title>
        <Accordion.Content active={activeIndex === 0}>
          <TieringExports />
        </Accordion.Content>

        {/* Change Tracking */}
        <Accordion.Title active={activeIndex === 1} index={1} onClick={setActiveTab}>
          <Icon name="dropdown" />
          Change Tracking
        </Accordion.Title>
        <Accordion.Content active={activeIndex === 1}>
          <ChangeQueryProvider>
            <ChangeAppRoot {...props} />
          </ChangeQueryProvider>
        </Accordion.Content>
      </Accordion>
    </StyledPageBackground>
  );
}
