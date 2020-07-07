import React from "react";
import { EqualColumns } from "@pmo-common/react-components";

import {
  VibrantTitledBox,
  InputField,
} from "../../../components/StyledComponents";
import Button from "../../../components/Button";

const ResultsSection = ({ impact, risk, tier, finalTier }) => {
  return (
    <VibrantTitledBox title="Tiering Calculation Results">
      <EqualColumns style={{ marginBottom: 0 }}>
        <>
          <InputField
            title="Calculated Impact"
            style={{ fontWeight: "bold" }}
            value={impact != null ? parseFloat(impact).toFixed(2) : ""}
            readOnly
            disabled
          />
          <InputField
            title="Calculated Tier"
            style={{ fontWeight: "bold" }}
            value={tier || ""}
            readOnly
            disabled
          />
        </>
        <>
          <InputField
            title="Calculated Risk"
            style={{ fontWeight: "bold" }}
            value={risk != null ? parseFloat(risk).toFixed(2) : ""}
            readOnly
            disabled
          />
          <InputField
            title="Final Tier"
            style={{ fontWeight: "bold" }}
            value={finalTier || ""}
            readOnly
            disabled
          />
        </>
      </EqualColumns>
    </VibrantTitledBox>
  );
};

export default ResultsSection;
