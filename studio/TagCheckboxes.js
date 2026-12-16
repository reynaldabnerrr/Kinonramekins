import { createElement } from "react";
import { set, useFormValue } from "sanity";
import {
  TAG_DEFINITIONS,
  extractCourseTagKeys,
} from "../src/lib/tag-rules.mjs";

export function TagCheckboxes(props) {
  const { value, onChange, readOnly } = props;
  const description = useFormValue(["description"]);
  const descriptionEn = useFormValue(["descriptionEn"]);
  const components = useFormValue(["components"]);
  const componentsEn = useFormValue(["componentsEn"]);

  const active = Array.isArray(value)
    ? value
    : extractCourseTagKeys({
        description,
        descriptionEn,
        components,
        componentsEn,
      });

  const selected = new Set(active);

  function toggle(key) {
    if (readOnly) return;
    const next = TAG_DEFINITIONS.map((t) => t.key).filter((k) =>
      k === key ? !selected.has(k) : selected.has(k),
    );
    onChange(set(next));
  }

  return createElement(
    "div",
    {
      style: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 220px), 1fr))",
        gap: "8px",
      },
    },
    TAG_DEFINITIONS.map((tag) => {
      const checked = selected.has(tag.key);
      return createElement(
        "label",
        {
          key: tag.key,
          style: {
            display: "flex",
            alignItems: "center",
            gap: "10px",
            padding: "9px 12px",
            borderRadius: "6px",
            border: "1px solid var(--card-border-color, #d4d4d8)",
            cursor: readOnly ? "not-allowed" : "pointer",
            fontSize: "14px",
            lineHeight: 1.3,
          },
        },
        createElement("input", {
          type: "checkbox",
          checked,
          disabled: readOnly,
          onChange: () => toggle(tag.key),
        }),
        createElement("span", null, tag.studioTitle),
      );
    }),
  );
}
