import type { Item } from "./data";
import "./openingPopup.css";
const safe = (url: string) =>
  /^(https:\/\/|\/(?![\/\\]))/.test(url) && !/[\\\s]/.test(url) ? url : "";
export function PopupContent({
  row,
  preview = false,
}: {
  row: Item;
  preview?: boolean;
}) {
  const link = safe(row.link || "");
  const content = (
    <>
      {row.image && safe(row.image) && (
        <img
          src={row.image}
          alt={row.alt || row.heading || "Announcement poster"}
        />
      )}
      {(row.heading || row.body || link) && (
        <div className="notice-copy">
          {row.heading && <h2>{row.heading}</h2>}
          {row.body && <p>{row.body}</p>}
          {link && <span>{row.buttonText || "View details"} ↗</span>}
        </div>
      )}
    </>
  );
  return (
    <div className="notice-content">
      {link && !preview ? <a href={link}>{content}</a> : content}
    </div>
  );
}
