import { useEffect, useRef, useState } from "react";
import { STUDIO } from "../lib/studio";
import "./StudioPill.css";

const KEY = `${STUDIO.slug}-pill-closed`;
const wasClosed = () => {
  try {
    return sessionStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
};
const icon = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

/**
 * Says who made the demo and sends each kind of visitor to the right page of the studio.
 * Appears once the visitor has scrolled, or after a few seconds where there is little to scroll.
 * Closing it lasts for the visit.
 */
export default function StudioPill() {
  const [shown, setShown] = useState(false);
  const [open, setOpen] = useState(false);
  const [closed, setClosed] = useState(wasClosed);
  const root = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (shown || closed) return;
    const show = () => setShown(true);
    // capture: also hears lists that scroll inside the page
    const onScroll = (e: Event) => {
      const box = e.target instanceof Element ? e.target : document.documentElement;
      const room = box.scrollHeight - box.clientHeight;
      if (box.scrollTop > Math.min(box.clientHeight * 0.6, room * 0.4)) show();
    };
    const timer = window.setTimeout(() => {
      if (document.documentElement.scrollHeight < window.innerHeight * 1.6) show();
    }, 6000);
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll, { capture: true });
    };
  }, [shown, closed]);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", key);
    window.addEventListener("pointerdown", away);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("pointerdown", away);
    };
  }, [open]);

  if (closed) return null;
  const close = () => {
    setClosed(true);
    try {
      sessionStorage.setItem(KEY, "1");
    } catch {
      /* closing still works for this page */
    }
  };

  return (
    <>
      <div className="studio-room" />
      <aside ref={root} aria-label="About this demo" className="studio-pill" data-shown={shown || undefined} inert={!shown}>
        <div id="studio-more" className="studio-more" data-open={open || undefined} inert={!open}>
          <div>
            <p>{STUDIO.intro}</p>
            <ul>
              {STUDIO.choices.map((c) => (
                <li key={c.href}>
                  <a href={c.href} target="_top">
                    <span>
                      <b>{c.title}</b>
                      <small>{c.text}</small>
                    </span>
                    <svg {...icon} strokeWidth="2">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="studio-bar">
          <button ref={toggle} type="button" className="studio-toggle" aria-expanded={open} aria-controls="studio-more" onClick={() => setOpen(!open)}>
            <svg {...icon} strokeWidth="2.4" className="studio-mark">
              <path d="M8 5H5v14h3M16 5h3v14h-3M13.5 8l-3 8" />
            </svg>
            <span>
              Made by <b>Paarla Studio</b>
            </span>
            <span className="studio-cta">{open ? "Less" : "Want one?"}</span>
          </button>
          <button type="button" className="studio-close" aria-label="Hide this message" onClick={close}>
            <svg {...icon} strokeWidth="2">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
      </aside>
    </>
  );
}
