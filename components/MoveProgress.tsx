"use client";
import { useState } from "react";
import { ui } from "@/content/ui";
import { exportProgress, importProgress } from "./game/store";

/** Copy progress to another device with a code. Nothing is sent to any server. */
export function MoveProgress() {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [paste, setPaste] = useState("");
  const [msg, setMsg] = useState("");
  return (
    <div className="move-progress">
      <button className="ghost small" aria-expanded={open} onClick={() => { setOpen(!open); setMsg(""); }}>📲 {ui.moveTitle}</button>
      {open && (
        <div className="move-box">
          <p className="signin-note">{ui.moveNote}</p>
          <div className="move-row">
            <button className="btn-soft" onClick={async () => {
              const c = exportProgress(); setCode(c);
              try { await navigator.clipboard.writeText(c); setMsg(ui.moveCopied); } catch { setMsg(ui.moveManual); }
            }}>{ui.moveCopy}</button>
          </div>
          {code && <textarea className="move-code" readOnly value={code} rows={3} onFocus={(e) => e.currentTarget.select()} aria-label={ui.moveCode} />}
          <label className="move-label">{ui.movePaste}
            <textarea value={paste} onChange={(e) => setPaste(e.target.value)} rows={3} />
          </label>
          <button className="btn-soft" disabled={!paste.trim()} onClick={() => {
            setMsg(importProgress(paste) ? ui.moveOk : ui.moveBad);
            setPaste("");
          }}>{ui.moveLoad}</button>
          {msg && <p className="signin-note" role="status">{msg}</p>}
        </div>
      )}
    </div>
  );
}
