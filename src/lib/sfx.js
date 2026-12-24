import { useSyncExternalStore } from 'react';

const STORAGE_KEY = 'archive_sfx';
const listeners = new Set();

let audioCtx = null;

function readStored() {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

let enabled = readStored();

function notify() {
  listeners.forEach((cb) => cb());
}

export function isSfxEnabled() {
  return enabled;
}

export function subscribeSfx(cb) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function setSfxEnabled(next) {
  enabled = Boolean(next);
  try {
    window.localStorage.setItem(STORAGE_KEY, enabled ? '1' : '0');
  } catch {
    // Ignore storage errors (private mode / quota).
  }
  notify();
  return enabled;
}

export function toggleSfx() {
  const next = setSfxEnabled(!enabled);
  if (next) playSnap();
  return next;
}

export function useSfx() {
  const active = useSyncExternalStore(subscribeSfx, isSfxEnabled, () => false);
  return { sfxEnabled: active, toggleSfx };
}

function getContext() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

/**
 * Subtle mechanical tick (25ms) for hover, step, and filter changes.
 */
export function playTick() {
  if (!enabled) return;
  try {
    const ctx = getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1400, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.022);
    gain.gain.setValueAtTime(0.028, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.025);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.026);
  } catch {
    // Audio unavailable; fail silently.
  }
}

/**
 * Clean dual-tone confirm blip (45ms) for opening entries, copying, or executing commands.
 */
export function playSnap() {
  if (!enabled) return;
  try {
    const ctx = getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.setValueAtTime(1320, now + 0.02);
    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  } catch {
    // Audio unavailable; fail silently.
  }
}

/**
 * Subtle descending tick for closing viewers or the command palette.
 */
export function playClose() {
  if (!enabled) return;
  try {
    const ctx = getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.045);
    gain.gain.setValueAtTime(0.032, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  } catch {
    // Audio unavailable; fail silently.
  }
}
