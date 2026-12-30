import { Link } from "react-router-dom";
import { createElement } from "react";

// Format visible text at render time, including CMS content. Leave attributes,
// form values, metadata and component props untouched.
function brandText(value) {
  if (typeof value !== "string" || !/\bJCAC\b/.test(value)) return value;
  const parts = value
    .split(/\b(JCAC)\b/)
    .map((part, i) =>
      i % 2
        ? createElement("bdi", { className: "jcac-mark", key: i }, part)
        : part,
    );
  // A single inline wrapper keeps link labels together in flex layouts.
  return value === "JCAC" ? parts[1] : createElement("bdi", null, ...parts);
}

const plain = new Set([
  "title",
  "style",
  "script",
  "textarea",
  "option",
  "code",
  "pre",
  "bdi",
  "text",
]);

export function branded(render) {
  return (type, props, ...args) => {
    if (
      props &&
      (type === Link || (typeof type === "string" && !plain.has(type)))
    ) {
      const children = props.children;
      if (typeof children === "string" && children.includes("JCAC")) {
        props = { ...props, children: brandText(children) };
      } else if (
        Array.isArray(children) &&
        children.some((c) => typeof c === "string" && c.includes("JCAC"))
      ) {
        props = { ...props, children: children.map(brandText) };
      }
    }
    return render(type, props, ...args);
  };
}
