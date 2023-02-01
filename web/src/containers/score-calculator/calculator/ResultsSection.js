import React from "react";
import { EqualColumns } from "@pmo-common/react-components";
import { faInfoCircle } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Tippy from "@tippy.js/react";
import { isNonNil } from "utils/fieldHelpers";
import * as TIP from "containers/score-calculator/calculator/ToolTipText";
import { PROJECT_TYPE } from "containers/score-calculator/calculator/CostFields";
import {
  VibrantTitledBox,
  InputField,
  FloatRightAnchor,
  InfoField,
} from "components/StyledComponents";
import { useTiering } from "containers/score-calculator/calculator/hooks/useTiering";
import { useCalculator } from "containers/score-calculator/calculator/hooks/useCalculator";
import { calculateAutoTier } from "containers/score-calculator/calculator/api";

const defaultIconColor = "var(--color-light-gray-darkest)";

const ResultsSection = () => {
  // Get tiering calculation results.
  const tiering = useTiering();

  // Get the Calculator state.
  const { state } = useCalculator();

  // Local auto-tier variable.
  const [autoTier, setAutoTier] = React.useState(null);

  const finalTierValue = () => {
    if (state.override_tier) {
      return state.override_tier;
    } else if (state.proposed_tier && state.proposed_tier_justification) {
      return state.proposed_tier;
    } else if (tiering?.calculated_tier) {
      return tiering?.calculated_tier;
    }
    if (tiering?.project_type === PROJECT_TYPE.PROGRAM) {
      return tiering?.auto_tier || autoTier;
    }

    return null;
  };

  /*
    This useEffect is used to retrieve the auto-tier 
    value for a Program project type when
    the required fields have been filled in.
  */
  React.useEffect(() => {
    // Ensure the project_type is Program
    if (tiering?.project_type?.toLowerCase() === "pgm") {
      // Verify the necessary attributes to perform the
      // auto-tier calculation are set.
      if (state?.contract_value && state?.start_date && state?.end_date) {
        const payload = {
          contractType: state.contract_type,
          contractValue: state.contract_value,
          startDate: state.start_date,
          endDate: state.end_date,
        };
        calculateAutoTier(payload).then(data => {
          if (data) {
            setAutoTier(data);
          }
        });
      } else {
        setAutoTier(null);
      }
    }
  }, [
    tiering?.project_type,
    state?.contract_type,
    state?.contract_value,
    state?.start_date,
    state?.end_date,
  ]);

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
                  value={tiering?.calculated_tier || ""}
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
                value={finalTierValue() || ""}
                readOnly
                disabled
                data-testid="final_tier_proposal"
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
                data-testid="calculated_impact_program"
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
                id="resultssection_calculated_tier_program"
                title="Calculated Tier"
                style={{ fontWeight: "bold" }}
                value={tiering?.calculated_tier || ""}
                readOnly
                disabled
                data-testid="calculated_tier_program"
              />
              <InfoField
                id="auto_tier_program"
                title="Auto-Tier"
                style={{ fontWeight: "bold" }}
                hoverText={TIP.autoTierToolTip}
                value={
                  tiering?.auto_tier ||
                  autoTier ||
                  "Not enough information to calculate."
                }
                readOnly
                disabled
                data-testid="auto_tier_program"
              />
            </>
            <>
              <InputField
                id="resultssection_calculated_risk_program"
                title="Calculated Risk"
                style={{ fontWeight: "bold" }}
                value={
                  tiering?.risk != null ? parseFloat(tiering?.risk).toFixed(2) : ""
                }
                readOnly
                disabled
                data-testid="calculated_risk_program"
              />
              <InputField
                id="resultssection_final_tier_program"
                title="Final Tier"
                style={{ fontWeight: "bold" }}
                value={finalTierValue() || ""}
                readOnly
                disabled
                data-testid="final_tier_program"
              />
            </>
          </EqualColumns>
        </VibrantTitledBox>
      )}
    </div>
  );
};

export default ResultsSection;
