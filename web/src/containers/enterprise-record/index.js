import React from "react";
import styled from "styled-components";

import { PageBackground } from "@pmo-common/react-components";
import EnterpriseRecord from "containers/enterprise-record/enterprise/EnterpriseRecord";

const StyledPageBackground = styled(PageBackground)`
  background-color: var(--color-light-grey-light) !important;

  padding: 1.25rem !important;
`;

export default function TieringLayout(props) {
  console.log(`etr props: ${JSON.stringify(props)}`);
  return (
    <>
      <StyledPageBackground className="box no-box-shadow">
        <EnterpriseRecord {...props} />
      </StyledPageBackground>
    </>
  );
}
