import { describe, expect, it } from "vitest";
import { matchingRuleFields, ruleMatchesSearch, ruleSearchPattern } from "../../utils/ruleSearch";

const rule = {
  vuln_num: "V-253254",
  rule_ver: "WN11-00-000005",
  rule_title: "Domain-joined systems must use Windows 11 Enterprise Edition 64-bit version.",
  vuln_discuss: "Features such as Credential Guard use virtualization-based security.",
  check_check_content: "Verify domain-joined systems are using Windows 11 Enterprise Edition.",
  finding_details: ["Manually verified compliant.", null],
  comments: null,
};

describe("ruleSearchPattern", () => {
  it("returns null for blank queries", () => {
    expect(ruleSearchPattern("")).toBeNull();
    expect(ruleSearchPattern("   ")).toBeNull();
  });

  it("treats regex characters literally", () => {
    expect(ruleSearchPattern("64-bit (x)").test("needs 64-bit (x) build")).toBe(true);
    expect(ruleSearchPattern(".*").test("anything")).toBe(false);
  });
});

describe("matchingRuleFields", () => {
  it("matches every field case-insensitively by default", () => {
    expect(matchingRuleFields(rule, "ENTERPRISE")).toEqual(["rule_title", "check_check_content"]);
  });

  it("limits matches to the chosen field", () => {
    expect(matchingRuleFields(rule, "enterprise", "check_check_content")).toEqual([
      "check_check_content",
    ]);
    expect(matchingRuleFields(rule, "credential", "rule_title")).toEqual([]);
  });

  it("searches each entry of multi-value fields and skips nulls", () => {
    expect(matchingRuleFields(rule, "compliant")).toEqual(["finding_details"]);
  });

  it("matches partial V-keys and STIG IDs", () => {
    expect(matchingRuleFields(rule, "253254")).toEqual(["vuln_num"]);
    expect(matchingRuleFields(rule, "wn11-00")).toEqual(["rule_ver"]);
  });
});

describe("ruleMatchesSearch", () => {
  it("keeps every rule when the query is blank", () => {
    expect(ruleMatchesSearch(rule, " ")).toBe(true);
  });

  it("drops rules with no match", () => {
    expect(ruleMatchesSearch(rule, "bluetooth")).toBe(false);
  });
});
