"use client";
import { ui } from "@/content/ui";
export function PrintButton() {
  return <button className="primary" onClick={() => window.print()}>🖨 {ui.print}</button>;
}
