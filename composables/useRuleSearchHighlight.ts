import type { Ref } from "vue";
import { RULE_SEARCH_ALL, ruleSearchPattern } from "~/utils/ruleSearch";

const HIGHLIGHT_NAME = "rule-search";

function highlightsSupported() {
  return typeof CSS !== "undefined" && "highlights" in CSS;
}

export function useRuleSearchHighlight(
  root: Ref<HTMLElement | null>,
  query: Ref<string>,
  field: Ref<string>,
) {
  let observer: MutationObserver | undefined;
  let frame = 0;

  function paint() {
    frame = 0;
    if (!root.value || !highlightsSupported()) {
      return;
    }
    CSS.highlights.delete(HIGHLIGHT_NAME);

    const pattern = ruleSearchPattern(query.value, "gi");
    if (!pattern) {
      return;
    }

    const selector =
      field.value === RULE_SEARCH_ALL
        ? "[data-rule-search]"
        : `[data-rule-search="${CSS.escape(field.value)}"]`;
    const ranges: Range[] = [];
    for (const element of root.value.querySelectorAll(selector)) {
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        for (const match of (node.textContent ?? "").matchAll(pattern)) {
          const range = new Range();
          range.setStart(node, match.index);
          range.setEnd(node, match.index + match[0].length);
          ranges.push(range);
        }
      }
    }
    if (ranges.length > 0) {
      CSS.highlights.set(HIGHLIGHT_NAME, new Highlight(...ranges));
    }
  }

  function schedule() {
    if (!frame) {
      frame = requestAnimationFrame(paint);
    }
  }

  watch([query, field], schedule);

  onMounted(() => {
    if (!root.value) {
      return;
    }
    observer = new MutationObserver(schedule);
    observer.observe(root.value, { subtree: true, childList: true, characterData: true });
    schedule();
  });

  onBeforeUnmount(() => {
    observer?.disconnect();
    cancelAnimationFrame(frame);
    if (highlightsSupported()) {
      CSS.highlights.delete(HIGHLIGHT_NAME);
    }
  });
}
