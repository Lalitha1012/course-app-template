"use client";
import { useSyncExternalStore } from "react";
import { course, LEVELS } from "@/content/course.config";

/** Player progress, kept in localStorage (falls back to memory if blocked). */
export type GameState = {
  xp: number;
  games: Record<string, number>; // gameId -> best stars (1-3)
  visited: Record<string, number[]>; // unit slug -> visited steps
  bestStreak: number;
};

const KEY = `${course.storageKey}-game-v1`;
const empty: GameState = { xp: 0, games: {}, visited: {}, bestStreak: 0 };
let state: GameState = empty;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) state = { ...empty, ...JSON.parse(raw) };
  } catch { /* ignore */ }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage blocked */ }
  listeners.forEach((l) => l());
}
function subscribe(l: () => void) {
  load();
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useGame(): GameState {
  return useSyncExternalStore(subscribe, () => { load(); return state; }, () => empty);
}

export function addXp(n: number) {
  load();
  state = { ...state, xp: state.xp + n };
  save();
  window.dispatchEvent(new CustomEvent("xp", { detail: n }));
}
export function finishGame(id: string, stars: number) {
  load();
  const prev = state.games[id] || 0;
  state = { ...state, games: { ...state.games, [id]: Math.max(prev, stars) } };
  save();
}
export function noteStreak(n: number) {
  load();
  if (n > state.bestStreak) { state = { ...state, bestStreak: n }; save(); }
}
export function markVisited(unit: string, step: number) {
  load();
  const v = new Set(state.visited[unit] || []);
  if (v.has(step)) return;
  v.add(step);
  state = { ...state, visited: { ...state.visited, [unit]: [...v] } };
  save();
}
export function resetAll() {
  state = empty;
  save();
}

export function levelFor(xp: number) {
  let i = 0;
  while (i + 1 < LEVELS.length && xp >= LEVELS[i + 1].xp) i++;
  const cur = LEVELS[i];
  const next = LEVELS[i + 1];
  const pct = next ? Math.round(((xp - cur.xp) / (next.xp - cur.xp)) * 100) : 100;
  return { index: i + 1, name: cur.name, next, pct };
}

/* ---------- Accessibility & comfort settings ---------- */
export type Settings = { noTimers: boolean; reduceMotion: boolean; bigText: boolean; highContrast: boolean; voiceRate: number };
const SKEY = `${course.storageKey}-settings-v1`;
const defaultSettings: Settings = { noTimers: false, reduceMotion: false, bigText: false, highContrast: false, voiceRate: 1 };
let settings: Settings = defaultSettings;
let sLoaded = false;
const sListeners = new Set<() => void>();
function sLoad() {
  if (sLoaded || typeof window === "undefined") return;
  sLoaded = true;
  try { const raw = localStorage.getItem(SKEY); if (raw) settings = { ...defaultSettings, ...JSON.parse(raw) }; } catch { /* ignore */ }
}
export function useSettings(): Settings {
  return useSyncExternalStore(
    (l) => { sLoad(); sListeners.add(l); return () => sListeners.delete(l); },
    () => { sLoad(); return settings; },
    () => defaultSettings,
  );
}
export function setSetting<K extends keyof Settings>(k: K, v: Settings[K]) {
  sLoad();
  settings = { ...settings, [k]: v };
  try { localStorage.setItem(SKEY, JSON.stringify(settings)); } catch { /* ignore */ }
  sListeners.forEach((l) => l());
}
export function getSettings() { sLoad(); return settings; }

/* ---------- Move progress between devices (nothing is stored online) ---------- */
const b64 = (s: string) => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64 = (s: string) => decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/"))));
/** A copyable code that holds this device's progress. */
export function exportProgress(): string {
  load();
  return `${course.storageKey}:` + b64(JSON.stringify(state));
}
/** Merge a progress code from another device into this one (keeps the best of both). */
export function importProgress(code: string): boolean {
  load();
  try {
    const [key, raw] = code.trim().split(":");
    if (key !== course.storageKey || !raw) return false; // a code from another course
    const p = JSON.parse(unb64(raw)) as Partial<GameState>;
    if (typeof p !== "object" || p === null) return false;
    const n = (v: unknown, max: number) => (typeof v === "number" && isFinite(v) ? Math.max(0, Math.min(max, Math.round(v))) : 0);
    const games = { ...state.games };
    for (const [k, v] of Object.entries(p.games || {})) games[k] = Math.max(games[k] || 0, n(v, 3));
    const visited: Record<string, number[]> = { ...state.visited };
    for (const [k, v] of Object.entries(p.visited || {}))
      if (Array.isArray(v)) visited[k] = [...new Set([...(visited[k] || []), ...v.map((x) => n(x, 200)).filter(Boolean)])].sort((a, b) => a - b);
    state = { xp: Math.max(state.xp, n(p.xp, 100000)), games, visited, bestStreak: Math.max(state.bestStreak, n(p.bestStreak, 10000)) };
    save();
    return true;
  } catch {
    return false;
  }
}
