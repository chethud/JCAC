import { useRef, type RefObject } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import type { Item } from "./data";

export function PhotoViewer({ modal, photos, index, select }: {
  modal: RefObject<HTMLDialogElement | null>;
  photos: Item[];
  index: number;
  select: (index: number) => void;
}) {
  const start = useRef<{x: number; y: number} | null>(null);
  const current = photos[index] ? index : 0;
  const photo = photos[current];
  const multiple = photos.length > 1;
  function move(step: number) {
    if (multiple) select((current + step + photos.length) % photos.length);
  }
  if (typeof document === "undefined" || !photo) return null;
  return createPortal(
    <dialog className="photo-view" aria-label="Photo gallery" ref={modal}
      onKeyDown={e => {
        if (e.key === "ArrowLeft") move(-1);
        if (e.key === "ArrowRight") move(1);
      }}
      onTouchStart={e => {
        const t = e.touches[0];
        start.current = e.touches.length === 1 ? {x: t.clientX, y: t.clientY} : null;
      }}
      onTouchCancel={() => { start.current = null; }}
      onTouchEnd={e => {
        const origin = start.current;
        start.current = null;
        if (!origin || e.touches.length) return;
        const dx = e.changedTouches[0].clientX - origin.x;
        const dy = e.changedTouches[0].clientY - origin.y;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) move(dx < 0 ? 1 : -1);
      }}>
      <img loading="lazy" src={photo.image} alt={photo.alt || photo.title} />
      <div className="actions">
        {multiple && <button type="button" aria-label="Previous photo" onClick={() => move(-1)}><ArrowLeft /></button>}
        <span aria-live="polite">{multiple && (current + 1) + " / " + photos.length + " · "}{photo.title}</span>
        {multiple && <button type="button" aria-label="Next photo" onClick={() => move(1)}><ArrowRight /></button>}
        <button type="button" aria-label="Close" onClick={() => modal.current?.close()}><X /></button>
      </div>
    </dialog>, document.body
  );
}
