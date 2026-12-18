import { useSyncExternalStore } from 'react';

/**
 * Two switchable visual systems share one component tree:
 *   endfield — light industrial exhibition terminal (default, :root tokens)
 *   palace   — dark gilded salon (overrides in styles/palace.css)
 *
 * The theme is just `data-theme` on <html>. The inline script in index.html sets
 * it before first paint so a returning visitor never sees a flash of the other
 * theme; everything below only changes it afterwards.
 */
export const THEMES = ['endfield', 'palace'];
export const THEME_LABELS = { endfield: 'Endfield', palace: 'Palace' };

const STORAGE_KEY = 'archive_theme';
const META_COLOR = { endfield: '#080808', palace: '#0c0b12' };

const listeners = new Set();

function read() {
  if (typeof document === 'undefined') return 'endfield';
  return document.documentElement.dataset.theme === 'palace' ? 'palace' : 'endfield';
}

function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function apply(next) {
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    /* private mode / storage blocked: the choice just won't persist */
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', META_COLOR[next]);
  listeners.forEach((fn) => fn());
}

/**
 * Switch theme. With the View Transitions API the new theme is revealed by a
 * circle growing from `origin` (the clicked button); without it, or with
 * prefers-reduced-motion, the swap is instant.
 */
export function setTheme(next, origin) {
  if (!THEMES.includes(next) || next === read()) return;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || typeof document.startViewTransition !== 'function') {
    apply(next);
    return;
  }

  const x = origin?.x ?? window.innerWidth / 2;
  const y = origin?.y ?? window.innerHeight / 2;
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

  const transition = document.startViewTransition(() => apply(next));
  transition.ready
    .then(() => {
      document.documentElement.animate(
        {
          clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`],
        },
        {
          duration: 700,
          easing: 'cubic-bezier(0.76, 0, 0.24, 1)',
          pseudoElement: '::view-transition-new(root)',
        },
      );
    })
    .catch(() => {});
}

export function useTheme() {
  return useSyncExternalStore(subscribe, read, () => 'endfield');
}
