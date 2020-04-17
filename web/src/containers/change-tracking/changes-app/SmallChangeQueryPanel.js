import React from "react";
import styled from "styled-components";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronDown } from "@fortawesome/free-solid-svg-icons";
import { TitledBox } from "@pmo-common/react-components";

const ShortTitledBox = styled(TitledBox)`
  height: 10rem;
  display: flex;
  flex-direction: column;
  flex-grow: 1;
  position: relative;
`;

const SwitchViewButton = styled.div`
  position: absolute;
  bottom: 1rem;
  right: 1rem;
  color: var(--color-stealth);

  &:hover {
    color: var(--color-data-blue);
  }
`;

const SmallChangeQueryPanel = ({ onChevronClick }) => {
  return (
    <ShortTitledBox title="Project Change Tracking">
      <SwitchViewButton>
        <FontAwesomeIcon icon={faChevronDown} onClick={onChevronClick} />
      </SwitchViewButton>
    </ShortTitledBox>
  );
};

export default SmallChangeQueryPanel;
