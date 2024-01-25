// @flow
import React from "react";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck, faMinusCircle } from "@fortawesome/free-solid-svg-icons";

/**
 * 0: General Info
 */
export const projectNameToolTip = <p>What is the name of this project?</p>;

export const paNumberToolTip = (
  <p>
    The Project Authorization id. It is the unique identifier for this effort. In
    PeopleSoft it is typically a 4 digit id.
    <li>
      <FontAwesomeIcon icon={faCheck} color={"green"} />
      &nbsp; indicates the PA Number is in the program database.
    </li>
    <li>
      <FontAwesomeIcon icon={faMinusCircle} color={"orange"} />
      &nbsp; indicates the PA Number is not in program database.
    </li>
  </p>
);

export const opportunityCRMToolTip = (
  <p>
    Optional field that allows the correlation of the award (PA) with the CRM
    opportunity ID.
  </p>
);

/**
 * 1: Major Program
 */

export const majorProgramToolTip = (
  <p>
    Optional field that allows the user to tie this project in to a family of other
    projects.
  </p>
);

export const contractValueToolTip = (
  <p>The current contract value as recorded in PeopleSoft for the PA.</p>
);

export const startDateToolTip = (
  <p>The recorded start date for this PA in PeopleSoft.</p>
);

export const endDateToolTip = <p>The recorded end date for this PA in PeopleSoft.</p>;

/**
 * 2: Program
 */

export const contractTypeToolTip = (
  <p>
    What type of contract is it? (There are many combinations of contracts types, select
    the answer that fits best)
  </p>
);

export const customerToolTip = (
  <p>
    How is the customer relationship? How hard do we anticipate working with this
    customer will be? How is our relationship on existing programs?
  </p>
);

export const scheduleToolTip = (
  <p>
    Guideline: <br /> - &lt; 5% (No Slack), <br /> - 5% (Little Slack), <br /> - 10%
    (Adequate Slack),
    <br /> - &gt; 15% (Significant Slack)
  </p>
);

export const technicalToolTip = (
  <p>How much technical experience does the program team have?</p>
);

export const dependencyToolTip = (
  <p>
    Dependency could refer to your dependency on another effort to be successful or how
    much dependency others have on you (examples are IRAD or Capital).
  </p>
);

export const mrToolTip = (
  <p>
    How would you describe your Management Reserve (MR) level? Adequate MR is sufficient
    to cover your program Risk Exposure.
  </p>
);

export const subKSCToolTip = (
  <p>How much risk is there with your sub-contracts/materials orders?</p>
);

export const strategicToolTip = (
  <p>
    What is the strategic importance of this proposal (potential follow on efforts, new
    business area, etc.)?
  </p>
);

/**
 * 2: Proposal
 */

export const proposalValueToolTip = (
  <p>
    If your proposal has range pricing select the highest value expected to be approved.
    Example a proposal with range pricing of $100M - $200M would be entered as 200.
  </p>
);

export const programTypeToolTip = (
  <p>
    What type of program is it? If there is a combination of program types, select the
    response with the highest number (e.g. a development and production contract would
    select "Development").
  </p>
);

export const solutionTypeToolTip = (
  <p>What kind of solution are we providing to our customer?</p>
);

export const totalDiscInvToolTip = (
  <p>
    Committed Discretionay Investment (B&P, Direct Sale, IRAD, & Capital)
    <br /> guidelines: <br /> - Low ~$1M, <br /> - Medium ~$5M, <br /> - High ~$10M
  </p>
);
export const soleSourceToolTip = <p>Is this a sole source proposal?</p>;
export const l3HarrisRoleToolTip = <p> What is the L3Harris role for this proposal?</p>;

export const opportunityTypeTooltip = (
  <p>What category does this opportunity fall into?</p>
);
export const strategicBeachheadTooltip = (
  <p>Does this opportunity open a path to significant future work?</p>
);

export const downloadFormulasToolTip = (
  <p>Click on this gray info icon to download the formulas document.</p>
);

export const autoTierToolTip = (
  <p>This value is calculated based on contract value, POP and contract type.</p>
);

/**
 * 3: External Data Store Connectivity
 */

export const crmStatusToolTip = (
  <p>
    If CRM (via FDW) connection is down, you can manually populate the information from
    CRM, but once the CRM connection is restored it is recommended to resave your entry
    to capture all CRM data.
  </p>
);

export const pmeomdStatusToolTip = (
  <p>
    If PMEO Metadata connection is down, you will still be able to save project
    information to the Tiering database.
  </p>
);

/**
 * 4: Enterprise
 */

export const enterpriseNameToolTip = <p>What is the name of this enterprise record?</p>;

export const enterpriseIdToolTip = (
  <p>
    This field is a unique identifier for this specific Enterprise Record and is
    auto-generated when the record is first saved.
  </p>
);
