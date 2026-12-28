"use client";
import { useEffect, useState } from "react";
import { ui } from "@/content/ui";
import { setSetting, useSettings, type Settings } from "./game/store";

/** Comfort settings applied as classes on <html>. */
export function A11yMenu() {
  const s = useSettings();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const h = document.documentElement;
    h.classList.toggle("big-text", s.bigText);
    h.classList.toggle("high-contrast", s.highContrast);
    h.classList.toggle("reduce-motion", s.reduceMotion);
  }, [s]);
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open]);
  const opts: [keyof Settings, string, string][] = [
    ["bigText", ui.a11y.bigText[0], ui.a11y.bigText[1]],
    ["highContrast", ui.a11y.highContrast[0], ui.a11y.highContrast[1]],
    ["reduceMotion", ui.a11y.reduceMotion[0], ui.a11y.reduceMotion[1]],
    ["noTimers", ui.a11y.noTimers[0], ui.a11y.noTimers[1]],
  ];
  return (
    <div className="a11y">
      <button className="top-btn" aria-expanded={open} aria-controls="a11y-panel" onClick={() => setOpen(!open)}>
        <span aria-hidden>♿</span><span className="top-btn-label">{ui.accessibility}</span>
      </button>
      {open && (
        <div id="a11y-panel" className="a11y-panel" role="group" aria-label={ui.a11y.title}>
          {opts.map(([k, label, hint]) => (
            <label key={k} className="switch">
              <input type="checkbox" role="switch" checked={!!s[k]} onChange={(e) => setSetting(k, e.target.checked as never)} />
              <span className="switch-ui" aria-hidden />
              <span><b>{label}</b><small>{hint}</small></span>
            </label>
          ))}
          <button className="ghost" onClick={() => setOpen(false)}>{ui.a11y.close}</button>
        </div>
      )}
    </div>
  );
}
