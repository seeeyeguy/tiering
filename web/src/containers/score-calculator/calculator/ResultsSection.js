import React from "react";

import { PROJECT_TYPE } from "./CostFields";
import { EqualColumns } from "@pmo-common/react-components";

import {
  VibrantTitledBox,
  InputField,
} from "../../../components/StyledComponents";
import Button from "../../../components/Button";

const ResultsSection = ({ impact, risk, tier, finalTier, project_type }) => {
  return (
    <div
      className="column"
      style={{ paddingLeft: 0, paddingTop: 0, paddingRight: 0 }}
    >
      {project_type === PROJECT_TYPE.PROPOSAL ? (
        <VibrantTitledBox title="Tiering Calculation Results">
          <EqualColumns style={{ marginBottom: 0 }}>
            <>
              <InputField
                title="Combined Score"
                style={{ fontWeight: "bold" }}
                value={risk != null ? parseFloat(risk).toFixed(1) : ""}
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
            <InputField
              title="Final Tier"
              style={{ fontWeight: "bold" }}
              value={finalTier || ""}
              readOnly
              disabled
            />
          </EqualColumns>
        </VibrantTitledBox>
      ) : (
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
        )}
    </div>
  );
};

export default ResultsSection;
