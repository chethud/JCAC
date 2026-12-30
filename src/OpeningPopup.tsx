import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { popupStatus } from "../lib/studio";
import { day, type Item } from "./data";
import { PopupContent } from "./PopupContent";

export function OpeningPopup({ rows }: { rows: Item[] }) {
  const navigate = useNavigate();
  const [row] = useState(() => {
    const today = day();
    return rows.find((r) => popupStatus(r, today) === "Active");
  });
  const modal = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = modal.current;
    if (!dialog) return;
    const intro = document.querySelector("#film-intro[open]");
    const open = () => dialog.showModal();
    if (intro) intro.addEventListener("close", open, { once: true });
    else open();
    return () => {
      intro?.removeEventListener("close", open);
      dialog.close();
    };
  }, []);
  if (!row) return null;
  return (
    <dialog
      ref={modal}
      className="opening-popup"
      aria-label={row.heading || "JCAC announcement"}
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
        const link = (e.target as Element).closest("a");
        if (!link || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.currentTarget.close();
        if (
          link.origin === location.origin &&
          !link.pathname.startsWith("/api/") &&
          !link.pathname.startsWith("/admin") &&
          !/\.\w+$/.test(link.pathname)
        ) {
          e.preventDefault();
          navigate(link.pathname + link.search + link.hash);
        }
      }}
    >
      <button
        type="button"
        aria-label="Close announcement"
        onClick={() => modal.current?.close()}
      >
        ×
      </button>
      <PopupContent row={row} />
    </dialog>
  );
}
