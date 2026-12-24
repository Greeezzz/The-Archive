import { useLayoutEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, useIsPresent, useReducedMotion } from 'motion/react';
import { ease } from '../lib/motion';
import { useTheme } from '../lib/theme';
import { useCopy } from '../lib/copy';
import './PageTransition.css';

/**
 * Route transition: a yellow/black slab wipes across (DESIGN.md §5, M1 v2).
 *
 * `AnimatePresence mode="wait"` serialises the two halves - the old page must
 * finish exiting before the new one mounts - so the user waits COVER + REVEAL.
 * Keep that sum under ~500ms or a click feels like it did nothing.
 */
const COVER = 0.16;   // exit: slabs sweep in over the old page
const REVEAL = 0.22;  // enter: slabs sweep out, revealing the new page
const LEAD = 0.04;    // ink trails the signal slab so the wipe reads as two strokes

/* ── Palace: ink-and-paper page turn ────────────────────────────────────
 * 1. a pale, torn-edged sheet rises from the bottom over the old page;
 * 2. the new page's title card sits on the sheet;
 * 3. dark ink runs down from the top over the sheet, then the new page is there.
 * The ragged edge is one generated SVG mask (original, deterministic), moved
 * with transform only. Enter animations are pure CSS (palace.css, "pt-ink");
 * framer only keeps the old page mounted while the sheet rises. */
const INK_COVER = 0.5;     // sheet rises over the old page
const INK_CONTENT_AT = 1.0; // new page starts fading in as the ink lands (stage = 1.5s in palace.css)

const EDGE_W = 1600;
const EDGE_H = 260;

const rng = (seed) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** Torn / splattered edge as a data-URI SVG (opaque below the edge). */
const EDGE_MASK = (() => {
  const rand = rng(20261218);
  const octave = (n) => Array.from({ length: n + 2 }, () => rand() * 2 - 1);
  const oct = [octave(4), octave(11), octave(34), octave(110)];
  const amp = [38, 20, 9, 4.5];
  const sample = (arr, t) => {
    const f = t * (arr.length - 2);
    const i = Math.floor(f);
    const u = f - i;
    const k = u * u * (3 - 2 * u);
    return arr[i] * (1 - k) + arr[i + 1] * k;
  };
  const N = 520;
  const pts = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    let y = 150;
    oct.forEach((arr, o) => { y += amp[o] * sample(arr, t); });
    y += (rand() - 0.5) * 5;
    pts.push([t * EDGE_W, Math.min(EDGE_H - 2, Math.max(8, y))]);
  }
  const d = `M0 ${EDGE_H}` + pts.map(([x, y]) => ` L${x.toFixed(1)} ${y.toFixed(1)}`).join('') + ` L${EDGE_W} ${EDGE_H}Z`;
  let specks = '';
  for (let i = 0; i < 170; i++) {
    const [x, y] = pts[Math.floor(rand() * pts.length)];
    const up = rand() ** 2 * 70 + 3;
    specks += `<circle cx="${(x + (rand() - 0.5) * 30).toFixed(1)}" cy="${(y - up).toFixed(1)}" r="${(0.7 + rand() * rand() * 3.2).toFixed(1)}"/>`;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${EDGE_W} ${EDGE_H}" preserveAspectRatio="none"><g fill="#000"><path d="${d}"/>${specks}</g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
})();

const edgeStyle = { '--pt-edge': EDGE_MASK, '--pt-edge-h': `${EDGE_H}px` };

let hasNavigated = false;

/**
 * True only for the very first page of the session. Later pages start at the
 * top: the new page mounts while the transition fully covers the screen, so
 * the jump is never seen (without this the old scroll offset carried over and
 * the header stayed in its "scrolled" look).
 */
function useFirstPage() {
  const [first] = useState(() => !hasNavigated);
  useLayoutEffect(() => {
    hasNavigated = true;
    if (!first) window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [first]);
  return first;
}

function InkTransition({ children, first }) {
  const c = useCopy();
  const { pathname } = useLocation();
  const isPresent = useIsPresent();
  const [entered, setEntered] = useState(false);
  const [title, caption] = c.transition[pathname] ?? c.transition.fallback;

  return (
    <motion.div
      className="pt-wrapper"
      /* keep the old page mounted until the sheet has covered it. The target
         must differ from the resting value, or framer skips the exit and
         unmounts at once. */
      exit={{ opacity: 0.999, transition: { duration: INK_COVER } }}
      style={edgeStyle}
    >
      {/* leaving: the sheet rises from the bottom */}
      {/* If the user clicks away while this page's own entrance is still running,
          the screen is already covered: hold the sheet there instead of
          dropping it below the screen and raising it again. */}
      <div
        className={`pt-ink pt-ink--sheet pt-ink--leave ${
          isPresent ? '' : !first && !entered ? 'is-held' : 'is-leaving'
        }`}
        aria-hidden="true"
      >
        <span className="pt-ink__body" />
      </div>

      {/* arriving: sheet (already covering) + title card + ink running down */}
      {!first && !entered && isPresent && (
        <div
          className="pt-ink-stage"
          aria-hidden="true"
          onAnimationEnd={(e) => e.target === e.currentTarget && setEntered(true)}
        >
          <div className="pt-ink pt-ink--sheet pt-ink--hold">
            <span className="pt-ink__body" />
          </div>
          <div className="pt-ink__title">
            <span className="pt-ink__title-main">{title}</span>
            <span className="pt-ink__title-sub">{caption}</span>
          </div>
          <div className="pt-ink pt-ink--ink">
            <span className="pt-ink__body" />
          </div>
        </div>
      )}

      <motion.div
        className="pt-content"
        initial={{ opacity: 0, y: 6 }}
        animate={{
          opacity: 1,
          y: 0,
          transition: { duration: 0.45, ease: ease.out, delay: first ? 0.05 : INK_CONTENT_AT },
        }}
        exit={{ opacity: 1 }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

export default function PageTransition({ children }) {
  const shouldReduceMotion = useReducedMotion();
  const theme = useTheme();
  const first = useFirstPage();

  if (shouldReduceMotion) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.15 }}
        className="pt-wrapper"
      >
        {children}
      </motion.div>
    );
  }

  if (theme === 'palace') return <InkTransition first={first}>{children}</InkTransition>;

  return (
    <motion.div
      className="pt-wrapper"
      /* Hold the exit window open only as long as the slabs need; no opacity
         fade on the wrapper, since the slabs already cover everything. */
      exit={{ opacity: 1, transition: { duration: COVER + LEAD } }}
    >
      <motion.span
        className="pt-slab pt-slab--ink"
        initial={{ scaleX: 1 }}
        animate={{
          scaleX: 0,
          transition: { duration: REVEAL, ease: ease.inOut, delay: LEAD },
        }}
        exit={{ scaleX: 1, transition: { duration: COVER, ease: ease.inOut, delay: LEAD } }}
        aria-hidden="true"
      />
      <motion.span
        className="pt-slab pt-slab--signal"
        initial={{ scaleX: 1 }}
        animate={{ scaleX: 0, transition: { duration: REVEAL, ease: ease.inOut } }}
        exit={{ scaleX: 1, transition: { duration: COVER, ease: ease.inOut } }}
        aria-hidden="true"
      />
      <motion.div
        className="pt-content"
        initial={{ opacity: 0, y: 8 }}
        animate={{
          opacity: 1,
          y: 0,
          /* Settle in as the slab clears rather than under it. */
          transition: { duration: 0.34, ease: ease.out, delay: REVEAL * 0.35 },
        }}
        exit={{ opacity: 0, transition: { duration: 0.1 } }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
