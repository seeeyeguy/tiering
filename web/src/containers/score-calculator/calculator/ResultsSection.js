import React from "react";
import { EqualColumns } from "@pmo-common/react-components";
import { faInfoCircle } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Tippy from "@tippy.js/react";
import { isNonNil } from "utils/fieldHelpers";
import * as TIP from "./ToolTipText";
import { PROJECT_TYPE } from "./CostFields";
import {
  VibrantTitledBox,
  InputField,
  FloatRightAnchor,
  InfoField,
} from "components/StyledComponents";
import { useTiering } from "./hooks/useTiering";

const defaultIconColor = "var(--color-light-gray-darkest)";

const ResultsSection = () => {
  // Get tiering calculation results.
  const tiering = useTiering();

  return (
    <div className="column" style={{ paddingLeft: 0, paddingTop: 0, paddingRight: 0 }}>
      {tiering?.project_type === PROJECT_TYPE.PROPOSAL ? (
        <VibrantTitledBox title="Tiering Calculation Results">
          <EqualColumns style={{ marginBottom: 0 }}>
            <>
              <InputField
                id="resultssection_combined_score"
                title="Combined Score"
                style={{ fontWeight: "bold" }}
                value={
                  isNonNil(tiering?.combined_score)
                    ? parseFloat(tiering?.combined_score).toFixed(1)
                    : ""
                }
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
                  id="resultssection_calculated_tier_proposal"
                  title="Calculated Tier"
                  style={{ fontWeight: "bold" }}
                  value={tiering?.tier || ""}
                  readOnly
                  disabled
                  data-testid="calculated_tier_proposal"
                />
              </div>
            </>
            <>
              <InputField
                id="results"
                title="Final Tier"
                style={{ fontWeight: "bold" }}
                value={tiering?.final_tier || ""}
                readOnly
                disabled
                data-testid="final_tier_proposal"
              />
              <InfoField
                id="auto_tier_proposal"
                title="Auto Tier"
                style={{ fontWeight: "bold" }}
                hoverText={TIP.autoTierToolTip}
                value={tiering?.auto_tier || "Not enough information to calculate."}
                readOnly
                disabled
                data-testid="auto_tier_proposal"
              />
            </>
          </EqualColumns>
        </VibrantTitledBox>
      ) : (
        <VibrantTitledBox title="Tiering Calculation Results">
          <EqualColumns style={{ marginBottom: 0 }}>
            <>
              <InputField
                id="resultssection_calculated_impact"
                title="Calculated Impact"
                style={{ fontWeight: "bold" }}
                value={
                  tiering?.impact != null ? parseFloat(tiering?.impact).toFixed(2) : ""
                }
                readOnly
                disabled
                data-testid="calculated_impact_program_irad"
              />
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
                id="resultssection_calculated_tier_program_irad"
                title="Calculated Tier"
                style={{ fontWeight: "bold" }}
                value={tiering?.tier || ""}
                readOnly
                disabled
                data-testid="calculated_tier_program_irad"
              />
              <InfoField
                id="auto_tier_program_irad"
                title="Auto Tier"
                style={{ fontWeight: "bold" }}
                hoverText={TIP.autoTierToolTip}
                value={tiering?.auto_tier || "Not enough information to calculate."}
                readOnly
                disabled
                data-testid="auto_tier_program_irad"
              />
            </>
            <>
              <InputField
                id="resultssection_calculated_risk_program_irad"
                title="Calculated Risk"
                style={{ fontWeight: "bold" }}
                value={
                  tiering?.risk != null ? parseFloat(tiering?.risk).toFixed(2) : ""
                }
                readOnly
                disabled
                data-testid="calculated_risk_program_irad"
              />
              <InputField
                id="resultssection_final_tier_program_irad"
                title="Final Tier"
                style={{ fontWeight: "bold" }}
                value={tiering?.final_tier || ""}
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
