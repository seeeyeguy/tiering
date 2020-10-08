// @flow
import React from "react";

/**
 * 0: General Info
 */
export const projectNameToolTip = <p>What is the name of this project</p>;

export const paNumberToolTip = (
  <p>
    The Project Authorization id. It is the unique identifier for this effort.
    In PeopleSoft it is typically a 4 digit id.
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
    Optional field that allows the user to tie this prjoect in to a family or
    other progects.
  </p>
);

export const contractValueToolTip = (
  <p>
    The currently recorded contract value as recorded in PeopleSoft for the PA
  </p>
);

export const startDateToolTip = (
  <p>The recorded Start date for this PA in PeopleSoft</p>
);

export const endDateToolTip = (
  <p>The recorded End date for this PA in PeopleSoft</p>
);

/**
 * 2: Program
 */

export const contractTypeToolTip = (
  <p>
    What type of contract is it? (There are many combinations of contracts
    types, select the answer that fits best)
  </p>
);

export const customerToolTip = (
  <p>
    How is the customer relationship? How hard do we anticipate working with
    this customer will be? How is our relationship on existing program?
  </p>
);

export const scheduleToolTip = (
  <p>
    Guideline: <br/> - &lt; 5% (No Slack), <br/> - 5% (Little Slack), <br/> - 10% (Adequate Slack),
    <br/> - &gt; 15% (Significant Slack)
  </p>
);

export const technicalToolTip = (
  <p>How much technical experience does the program team have?</p>
);

export const dependencyToolTip = (
  <p>
    Dependency could refer to your dependency on another effort to be successful
    or how much dependency do others have on you (examples are IRAD or Capital).
  </p>
);

export const mrToolTip = (
  <p>
    How would you describe your Management Reserve (MR) levels (Adequate MR is
    sufficient to cover your program Risk Exposure)?
  </p>
);

export const subKSCToolTip = (
  <p>How much risk is there with your sub-contracts/materials orders?</p>
);

export const strategicToolTip = (
  <p>
    What is the strategic importance of this proposal (potential follow on
    efforts, new business area, etc.)?
  </p>
);

/**
 * 2: Proposal
 */

export const proposalValueToolTip = (
  <p>
    If your proposal has range pricing select the highest value expected to be
    approved. Example a proposal with range pricing of $100M - $200M would be
    entered as $200.
  </p>
);

export const strategicImpToolTip = (
  <p>
    What is the strategic importance of this proposal (potential follow on
    efforts, new business area, etc.)?
  </p>
);

export const programTypeToolTip = (
  <p>
    What type of program is it? If there is a combination of program types
    select the selet the response with highest number. Example A development and
    production contract would select Development.
  </p>
);

export const solutionTypeToolTip = (
  <p>What kind of solution are we providing to our customer?</p>
);

export const teamingContentToolTip = (
  <p>
    Teaming content refers to what portion of the work that was awarded to
    L3Harris is being executed by other companies (either as a team mate, or a
    sub-contract to L3Harris).
  </p>
);

export const intDomComToolTip = (
  <p>
    Commercial refers to all Commercial contracts. Domestic & International
    refer to gov't contracts.
  </p>
);

export const totalDiscInvToolTip = (
  <p>
    Committed Discretionay Investment (B&P, Direct Sale, IRAD, & Capital)
    <br/> guidelines: <br/> - Low ~ $1M, <br/> - Medium ~$5M, <br/> - High ~$10M
  </p>
);

export const soleSourceToolTip = <p>Is this a sole source proposal?</p>;

export const primeSubToolTip = (
  <p> Is L3Harris the Prime or a sub for this proposal?</p>
);
