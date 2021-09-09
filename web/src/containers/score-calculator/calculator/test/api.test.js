import { proposalDropdowns } from "test/mocks/calculator/fixtures";
import { loadProposalDropdownOptions } from "../api";

describe("calculator api", () => {
  it("should remove blanks when loading proposal dropdowns", async () => {
    const [_blank1, ...roles] = proposalDropdowns.l3harris_roles;
    const [_blank2, ...beachheads] = proposalDropdowns.strategic_beachheads;
    const [_blank3, ...oppotunityTypes] = proposalDropdowns.opportunity_types;
    const options = await loadProposalDropdownOptions();
    expect(options).toHaveProperty("l3harris_roles", roles);
    expect(options).toHaveProperty("strategic_beachheads", beachheads);
    expect(options).toHaveProperty("opportunity_types", oppotunityTypes);
  });
});
