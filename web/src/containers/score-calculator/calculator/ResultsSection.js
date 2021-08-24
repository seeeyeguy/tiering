import React from "react";
import { EqualColumns } from "@pmo-common/react-components";
import { faInfoCircle } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Tippy from "@tippy.js/react";
import * as TIP from "./ToolTipText";
import { PROJECT_TYPE } from "./CostFields";
import {
  VibrantTitledBox,
  InputField,
  FloatRightAnchor,
} from "../../../components/StyledComponents";

const defaultIconColor = "var(--color-light-gray-darkest)";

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
                data-testid="combined_score_proposal"
              />
              <div>
                <div>
                  <Tippy
                    content={TIP.downloadFormulasToolTip}
                    placement="bottom-end"
                    // style={{}}
                    // The [,] array below tells Tippy to "use default values"
                    // eslint-disable-next-line no-sparse-arrays
                    delay={[,]}
                  >
                    <FloatRightAnchor
                      className="fas fa-info-circle"
                      href="/TieringFormulas.pdf"
                      download="TieringFormulas.pdf"
                    >
                      <FontAwesomeIcon
                        className="fas"
                        icon={faInfoCircle}
                        style={{ color: defaultIconColor }}
                      />
                    </FloatRightAnchor>
                  </Tippy>
                </div>
                <InputField
                  title="Calculated Tier"
                  style={{ fontWeight: "bold" }}
                  value={tier || ""}
                  readOnly
                  disabled
                  data-testid="calculated_tier_proposal"
                />
              </div>
            </>
            <InputField
              title="Final Tier"
              style={{ fontWeight: "bold" }}
              value={finalTier || ""}
              readOnly
              disabled
              data-testid="final_tier_proposal"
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
                data-testid="calculated_impact_program_irad"
              />
              <div>
                <div>
                  <Tippy
                    content={TIP.downloadFormulasToolTip}
                    placement="bottom-end"
                    // style={{}}
                    // The [,] array below tells Tippy to "use default values"
                    // eslint-disable-next-line no-sparse-arrays
                    delay={[,]}
                  >
                    <FloatRightAnchor
                      className="fas fa-info-circle"
                      href="/TieringFormulas.pdf"
                      download="TieringFormulas.pdf"
                    >
                      <FontAwesomeIcon
                        className="fas"
                        icon={faInfoCircle}
                        style={{ color: defaultIconColor }}
                      />
                    </FloatRightAnchor>
                  </Tippy>
                </div>
                <InputField
                  title="Calculated Tier"
                  style={{ fontWeight: "bold" }}
                  value={tier || ""}
                  readOnly
                  disabled
                  data-testid="calculated_tier_program_irad"
                />
              </div>
            </>
            <>
              <InputField
                title="Calculated Risk"
                style={{ fontWeight: "bold" }}
                value={risk != null ? parseFloat(risk).toFixed(2) : ""}
                readOnly
                disabled
                data-testid="calculated_risk_program_irad"
              />
              <InputField
                title="Final Tier"
                style={{ fontWeight: "bold" }}
                value={finalTier || ""}
                readOnly
                disabled
                data-testid="final_tier_program_irad"
              />
            </>
          </EqualColumns>
        </VibrantTitledBox>
      )}
    </div>
  );
};

export default ResultsSection;
