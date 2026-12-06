export const RULE_SEARCH_ALL = "all";

export const RULE_SEARCH_FIELDS = [
  { id: "vuln_num", label: "V-key" },
  { id: "rule_ver", label: "STIG ID" },
  { id: "rule_id", label: "Rule ID" },
  { id: "group_title", label: "SRG ID" },
  { id: "rule_title", label: "Title" },
  { id: "vuln_discuss", label: "Discussion" },
  { id: "check_check_content", label: "Check" },
  { id: "fixtext", label: "Fix" },
  { id: "finding_details", label: "Finding Details" },
  { id: "comments", label: "Comments" },
];

export type RuleSearchText = string | null | undefined | Array<string | null | undefined>;

export function ruleSearchPattern(query: string, flags = "i"): RegExp | null {
  const trimmed = query?.trim();
  if (!trimmed) {
    return null;
  }
  return new RegExp(trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), flags);
}

export function matchingRuleFields(
  rule: Record<string, RuleSearchText>,
  query: string,
  field = RULE_SEARCH_ALL,
) {
  const pattern = ruleSearchPattern(query);
  if (!pattern || !rule) {
    return [];
  }
  const fieldIds = field === RULE_SEARCH_ALL ? RULE_SEARCH_FIELDS.map((f) => f.id) : [field];
  return fieldIds.filter((id) => [rule[id]].flat().some((text) => text && pattern.test(text)));
}

export function ruleMatchesSearch(
  rule: Record<string, RuleSearchText>,
  query: string,
  field = RULE_SEARCH_ALL,
) {
  return !ruleSearchPattern(query) || matchingRuleFields(rule, query, field).length > 0;
}
