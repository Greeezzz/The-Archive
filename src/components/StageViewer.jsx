import { useEffect, useRef, useCallback, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ease, dur } from '../lib/motion';
import { extractPalette } from '../lib/color';
import { playTick, playSnap, playClose } from '../lib/sfx';
import { useCopy } from '../lib/copy';
import Frame from './lines/Frame';
import ScanLine from './lines/ScanLine';
import GhostText from './lines/GhostText';
import DashRule from './lines/DashRule';
import './StageViewer.css';

const MAX_ZOOM = 4;
const gcd = (a, b) => (b ? gcd(b, a % b) : a);

async function copyText(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to execCommand below.
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

/**
 * Archive stage viewer (DESIGN.md §4, TASKS-V2 Phase E).
 *
 * Replaces the two modal components. Layout is the console skeleton: meta
 * column on the left, framed art in the middle, pager at the bottom.
 *
 * Behaviour carried over from the modals: portal, focus trap, Esc, scroll
 * lock, and focus returning to the card that opened it. Paging is wired to
 * the caller so the URL stays the single source of truth.
 */
export default function StageViewer({
  entry,
  index,
  total,
  entries = [],
  onSelect,
  kind = 'operator',
  onClose,
  onPrev,
  onNext,
}) {
  const c = useCopy();
  const [imgError, setImgError] = useState(false);
  const [seenEntry, setSeenEntry] = useState(entry);
  const [meta, setMeta] = useState(null);
  const [palette, setPalette] = useState([]);
  const [zoom, setZoom] = useState({ scale: 1, x: 0, y: 0 });
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fsError, setFsError] = useState(false);
  const [toast, setToast] = useState('');
  const panelRef = useRef(null);
  const artRef = useRef(null);
  const stripRef = useRef(null);
  const dragRef = useRef(null);
  const touchRef = useRef(null);
  const closeRef = useRef(null);
  const toastTimerRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  // Adjust state during render when the entry changes: a fresh entry must not
  // inherit the previous one's broken-image flag, measured size, palette or zoom.
  if (seenEntry !== entry) {
    setSeenEntry(entry);
    setImgError(false);
    setMeta(null);
    setPalette([]);
    setZoom({ scale: 1, x: 0, y: 0 });
  }
  const scanKey = seenEntry.number ?? seenEntry.id;

  const isOperator = kind === 'operator';
  const num = isOperator ? entry.number || '000' : String(entry.id).padStart(3, '0');
  const title = isOperator ? entry.name : entry.title;
  const entryColor = entry.color || '#111111';
  const hasPrev = index > 0;
  const hasNext = index < total - 1;
  const zoomed = zoom.scale > 1;

  const flashToast = useCallback((msg) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(''), 2800);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const handleClose = useCallback(() => {
    playClose();
    onClose();
  }, [onClose]);

  const handleShare = useCallback(async () => {
    const ok = await copyText(window.location.href);
    playSnap();
    flashToast(ok ? `LINK_COPIED // ENTRY-${num}` : 'COPY_UNAVAILABLE');
  }, [num, flashToast]);

  const handleCopyHex = useCallback(async (hex) => {
    const value = String(hex).toUpperCase();
    const ok = await copyText(value);
    playSnap();
    flashToast(ok ? `HEX_COPIED // ${value}` : 'COPY_UNAVAILABLE');
  }, [flashToast]);

  const handlePrev = useCallback(() => {
    if (hasPrev) {
      playTick();
      onPrev();
    }
  }, [hasPrev, onPrev]);

  const handleNext = useCallback(() => {
    if (hasNext) {
      playTick();
      onNext();
    }
  }, [hasNext, onNext]);

  // Latest handlers behind a ref so the key listener effect can mount once.
  const keyHandlers = useRef({ handleClose, handlePrev, handleNext, handleShare });
  useEffect(() => {
    keyHandlers.current = { handleClose, handlePrev, handleNext, handleShare };
  }, [handleClose, handlePrev, handleNext, handleShare]);

  // Esc to close, arrows to page, C to copy share link, Tab trap inside the panel. Mount-only.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        keyHandlers.current.handleClose();
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        keyHandlers.current.handlePrev();
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        keyHandlers.current.handleNext();
        return;
      }
      if (e.key.toLowerCase() === 'c' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        keyHandlers.current.handleShare();
        return;
      }
      if (e.key !== 'Tab') return;

      const panel = panelRef.current;
      if (!panel) return;
      const focusable = panel.querySelectorAll(
        'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    const previouslyFocused = document.activeElement;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    window.addEventListener('keydown', onKey);

    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      previouslyFocused?.focus();
    };
  }, []);

  // Mirror real fullscreen state so leaving via browser chrome keeps the label.
  useEffect(() => {
    const onChange = () => setIsFullscreen(document.fullscreenElement === panelRef.current);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  // Preload adjacent entries so paging or swiping renders with zero flash.
  useEffect(() => {
    const neighbors = [entries[index - 1], entries[index + 1]].filter(Boolean);
    neighbors.forEach((item) => {
      if (!item.image) return;
      const img = new Image();
      img.decoding = 'async';
      img.src = item.image;
    });
  }, [index, entries]);

  // Keep the active thumbnail centred without touching focus.
  useEffect(() => {
    const strip = stripRef.current;
    const active = strip?.querySelector('[aria-current="true"]');
    if (!strip || !active) return;
    strip.scrollTo({
      left: active.offsetLeft - strip.clientWidth / 2 + active.clientWidth / 2,
      behavior: shouldReduceMotion ? 'auto' : 'smooth',
    });
  }, [scanKey, shouldReduceMotion]);

  const toggleFullscreen = useCallback(async () => {
    const panel = panelRef.current;
    setFsError(false);
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (panel?.requestFullscreen) {
        await panel.requestFullscreen();
      } else {
        setFsError(true);
      }
    } catch {
      setFsError(true);
    }
  }, []);

  const clampPan = useCallback((x, y, scale) => {
    const box = artRef.current?.getBoundingClientRect();
    if (!box) return { x, y };
    const img = artRef.current.querySelector('img');
    const nw = img?.naturalWidth || box.width;
    const nh = img?.naturalHeight || box.height;
    const fit = Math.min(box.width / nw, box.height / nh);
    const maxX = Math.max(0, (nw * fit * (scale - 1)) / 2);
    const maxY = Math.max(0, (nh * fit * (scale - 1)) / 2);
    return {
      x: Math.max(-maxX, Math.min(maxX, x)),
      y: Math.max(-maxY, Math.min(maxY, y)),
    };
  }, []);

  const stepZoom = useCallback((delta) => {
    setZoom((z) => {
      const scale = Math.min(MAX_ZOOM, Math.max(1, Number((z.scale + delta).toFixed(2))));
      if (scale === 1) return { scale: 1, x: 0, y: 0 };
      const clamped = clampPan(z.x, z.y, scale);
      return { scale, ...clamped };
    });
  }, [clampPan]);

  const resetZoom = useCallback(() => setZoom({ scale: 1, x: 0, y: 0 }), []);

  useEffect(() => {
    const el = artRef.current;
    if (!el) return;
    const onWheel = (e) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.35 : -0.35;
      stepZoom(delta);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [stepZoom]);

  const onDoubleClick = (e) => {
    if (zoomed) {
      resetZoom();
      return;
    }
    const box = artRef.current?.getBoundingClientRect();
    if (!box) return;
    const targetScale = 2.2;
    const dx = box.left + box.width / 2 - e.clientX;
    const dy = box.top + box.height / 2 - e.clientY;
    const clamped = clampPan(dx * (targetScale - 1) * 0.6, dy * (targetScale - 1) * 0.6, targetScale);
    setZoom({ scale: targetScale, ...clamped });
    playTick();
  };

  const onPointerDown = (e) => {
    if (!zoomed) return;
    dragRef.current = { x: e.clientX, y: e.clientY, ox: zoom.x, oy: zoom.y };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e) => {
    const drag = dragRef.current;
    if (!drag) return;
    const next = clampPan(drag.ox + e.clientX - drag.x, drag.oy + e.clientY - drag.y, zoom.scale);
    setZoom((z) => ({ ...z, ...next }));
  };

  const endDrag = (e) => {
    if (!dragRef.current) return;
    dragRef.current = null;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  };

  // Single-finger horizontal swipe navigates entries when not zoomed.
  const onTouchStart = (e) => {
    if (zoomed || e.touches.length !== 1) {
      touchRef.current = null;
      return;
    }
    const t = e.touches[0];
    touchRef.current = { x: t.clientX, y: t.clientY };
  };

  const onTouchEnd = (e) => {
    const start = touchRef.current;
    touchRef.current = null;
    if (!start || zoomed || e.changedTouches.length !== 1) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) < 56 || Math.abs(dx) <= Math.abs(dy) * 1.4) return;
    if (dx < 0) handleNext();
    else handlePrev();
  };

  const dims = meta ? `${meta.w} × ${meta.h} PX` : imgError ? 'UNAVAILABLE' : 'READING…';
  const ratio = meta ? `${meta.rw}:${meta.rh}` : '—';

  return createPortal(
    <motion.div
      className="stage"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: dur.ui }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="stage-title"
    >
      <motion.div
        className="stage__panel"
        ref={panelRef}
        style={{ '--entry': entryColor }}
        initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
        animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
        transition={{ duration: dur.panel, ease: ease.out }}
      >
        {/* ── Header row: label + actions + close ── */}
        <div className="stage__top">
          <span className="stage__top-label" id="stage-title">
            {c.stage.top(isOperator, num)}
          </span>
          <div className="stage__top-actions">
            {toast && (
              <span className="stage__toast" role="status" aria-live="polite">
                {toast}
              </span>
            )}
            <button
              className="stage__share-btn"
              onClick={handleShare}
              aria-label="Copy shareable link to this entry"
              title="Copy link (C)"
            >
              <span>{c.stage.share}</span>
              <span aria-hidden="true">↗</span>
            </button>
            <button
              className="stage__icon-btn"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
              title={fsError ? 'Fullscreen unavailable in this browser' : undefined}
            >
              <span aria-hidden="true">{isFullscreen ? '⤡' : '⤢'}</span>
            </button>
            <button
              className="stage__close"
              onClick={handleClose}
              ref={closeRef}
              aria-label="Close stage viewer"
            >
              <span aria-hidden="true">✕</span>
            </button>
          </div>
        </div>

        <DashRule className="stage__rule" />
        {fsError && (
          <span className="stage__notice" role="status">
            FULLSCREEN UNAVAILABLE HERE — VIEWER STAYS IN PAGE
          </span>
        )}

        {/* ── Body: meta column + stage ── */}
        <div className="stage__body">
          {/* Meta column */}
          <aside className="stage__meta">
            <div className="stage__progress">
              <span className="stage__progress-num">
                {String(index + 1).padStart(2, '0')}
                <span className="stage__progress-sep"> / </span>
                {String(total).padStart(2, '0')}
              </span>
              <span className="stage__progress-track" aria-hidden="true">
                <span
                  className="stage__progress-fill"
                  style={{ width: `${((index + 1) / total) * 100}%` }}
                />
              </span>
            </div>

            <dl className="stage__fields">
              <div className="stage__field">
                <dt>{c.stage.fields.entry}</dt>
                <dd>{num}</dd>
              </div>
              <div className="stage__field">
                <dt>{c.stage.fields.name}</dt>
                <dd>{title}</dd>
              </div>
              <div className="stage__field">
                <dt>{c.stage.fields.color}</dt>
                <dd>
                  <button
                    type="button"
                    className="stage__color-btn"
                    onClick={() => handleCopyHex(entryColor)}
                    title={`Copy ${String(entryColor).toUpperCase()}`}
                    aria-label={`Copy primary color ${String(entryColor).toUpperCase()}`}
                  >
                    <span
                      className="stage__swatch"
                      style={{ background: entryColor }}
                      aria-hidden="true"
                    />
                    <span>{String(entryColor).toUpperCase()}</span>
                  </button>
                </dd>
              </div>
              {palette.length > 0 && (
                <div className="stage__field">
                  <dt>{c.stage.fields.palette}</dt>
                  <dd className="stage__palette-row">
                    {palette.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        className="stage__palette-chip"
                        style={{ background: hex }}
                        onClick={() => handleCopyHex(hex)}
                        title={`Copy ${hex}`}
                        aria-label={`Copy extracted color ${hex}`}
                      />
                    ))}
                  </dd>
                </div>
              )}
              <div className="stage__field">
                <dt>{c.stage.fields.source}</dt>
                <dd>{dims}</dd>
              </div>
              <div className="stage__field">
                <dt>{c.stage.fields.ratio}</dt>
                <dd>{ratio}</dd>
              </div>
              {isOperator && (
                <div className="stage__field">
                  <dt>{c.stage.fields.instagram}</dt>
                  <dd>
                    <a
                      href={entry.instagram || 'https://www.instagram.com/chelokebab10k/'}
                      target="_blank"
                      rel="noreferrer"
                      className="stage__ext-link"
                    >
                      {entry.instagram ? c.stage.igPost : c.stage.igProfile}
                    </a>
                  </dd>
                </div>
              )}
              {!isOperator && entry.githubLink && (
                <div className="stage__field">
                  <dt>{c.stage.fields.creator}</dt>
                  <dd>
                    <a
                      href={entry.githubLink}
                      target="_blank"
                      rel="noreferrer"
                      className="stage__ext-link"
                    >
                      GITHUB ↗
                    </a>
                  </dd>
                </div>
              )}
            </dl>

            <GhostText size="clamp(52px, 6.5vw, 108px)" className="stage__ghost">
              {num}
            </GhostText>
          </aside>

          {/* Stage: framed art */}
          <div className="stage__art-col">
            <Frame className="stage__frame" hoverable={false}>
              <div
                className={`stage__art${zoomed ? ' stage__art--zoomed' : ''}`}
                ref={artRef}
                onDoubleClick={onDoubleClick}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                onTouchStart={onTouchStart}
                onTouchEnd={onTouchEnd}
              >
                <ScanLine key={scanKey} active={!shouldReduceMotion} />
                {!imgError ? (
                  <img
                    src={entry.image}
                    alt={title}
                    className="stage__image"
                    decoding="async"
                    draggable="false"
                    style={{ transform: `translate(${zoom.x}px, ${zoom.y}px) scale(${zoom.scale})` }}
                    onLoad={(e) => {
                      const img = e.currentTarget;
                      const { naturalWidth: w, naturalHeight: h } = img;
                      if (!w || !h) return;
                      const d = gcd(w, h);
                      setMeta({ w, h, rw: w / d, rh: h / d });
                      setPalette(extractPalette(img, 4));
                    }}
                    onError={() => setImgError(true)}
                  />
                ) : (
                  <div className="stage__image-fallback">
                    <span>{num}</span>
                  </div>
                )}
                {zoomed ? (
                  <span className="stage__zoom-badge">{zoom.scale.toFixed(1)}×</span>
                ) : (
                  <span className="stage__hint-badge" aria-hidden="true">
                    {c.stage.zoomHint}
                  </span>
                )}
              </div>

              <div className="stage__zoom" role="group" aria-label="Zoom controls">
                <button
                  className="stage__icon-btn"
                  onClick={() => stepZoom(-0.5)}
                  disabled={!zoomed}
                  aria-label="Zoom out"
                >
                  <span aria-hidden="true">−</span>
                </button>
                <button
                  className="stage__icon-btn"
                  onClick={resetZoom}
                  disabled={!zoomed}
                  aria-label="Reset zoom"
                >
                  <span aria-hidden="true">1:1</span>
                </button>
                <button
                  className="stage__icon-btn"
                  onClick={() => stepZoom(0.5)}
                  disabled={zoom.scale >= MAX_ZOOM}
                  aria-label="Zoom in"
                >
                  <span aria-hidden="true">+</span>
                </button>
              </div>
            </Frame>

            {/* Quote / description under the art */}
            <div className="stage__caption">
              {isOperator ? (
                <>
                  <span className="stage__caption-label">{c.stage.transcript}</span>
                  <blockquote className="stage__quote">
                    &ldquo;{entry.quote}&rdquo;
                  </blockquote>
                </>
              ) : (
                <p className="stage__quote">{entry.description}</p>
              )}
            </div>
          </div>
        </div>

        {/* ── Filmstrip: neighbours in the active filtered list ── */}
        {entries.length > 1 && (
          <div className="stage__strip" ref={stripRef} role="group" aria-label="Browse entries">
            {entries.map((item, i) => {
              const id = isOperator ? item.number : String(item.id);
              const label = isOperator ? item.name : item.title;
              const active = id === (isOperator ? String(num) : String(entry.id));
              return (
                <button
                  key={id}
                  className={`stage__thumb${active ? ' stage__thumb--active' : ''}`}
                  onClick={() => {
                    if (!active) {
                      playTick();
                      onSelect?.(item);
                    }
                  }}
                  aria-current={active ? 'true' : undefined}
                  aria-label={`${String(i + 1).padStart(2, '0')} ${label}`}
                  title={label}
                >
                  <img src={item.image} alt="" loading="lazy" draggable="false" />
                  <span className="stage__thumb-num">{String(i + 1).padStart(2, '0')}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* ── Bottom pager ── */}
        <div className="stage__bottom">
          <span className="stage__bottom-meta">
            {c.stage.bottom(isOperator)}
          </span>

          <div className="stage__pager">
            <button
              className="stage__pager-btn"
              onClick={handlePrev}
              disabled={!hasPrev}
              aria-label="Previous entry"
            >
              <span aria-hidden="true">‹</span>
            </button>
            <span className="stage__pager-cell">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={num}
                  initial={shouldReduceMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={shouldReduceMotion ? undefined : { opacity: 0 }}
                  transition={{ duration: dur.micro }}
                >
                  {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
                </motion.span>
              </AnimatePresence>
            </span>
            <button
              className="stage__pager-btn"
              onClick={handleNext}
              disabled={!hasNext}
              aria-label="Next entry"
            >
              <span aria-hidden="true">›</span>
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
}
