import React from "react";
import styled from "styled-components";

import { PageBackground } from "@pmo-common/react-components";
import ChangeAppRoot from "./changes-app/ChangeAppRoot";
import { ChangeQueryProvider } from "./changes-app/context";

const StyledPageBackground = styled(PageBackground)`
  background-color: var(--color-light-grey-light) !important;
  padding: 1.25rem !important;
`;

export default function TieringLayout({ ...props }) {
  return (
    <StyledPageBackground className="box no-box-shadow">
      <ChangeQueryProvider>
        <ChangeAppRoot {...props} />
      </ChangeQueryProvider>
    </StyledPageBackground>
  );
}
