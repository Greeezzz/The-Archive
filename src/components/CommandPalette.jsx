import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import characters from '../data/characters.json';
import banners from '../data/banners.json';
import { useSfx, playTick, playSnap, playClose } from '../lib/sfx';
import { useTheme, setTheme, THEME_LABELS } from '../lib/theme';
import { useCopy } from '../lib/copy';
import { dur, ease } from '../lib/motion';
import './CommandPalette.css';

export default function CommandPalette({ open, onClose }) {
  const navigate = useNavigate();
  const theme = useTheme();
  const copy = useCopy();
  const { sfxEnabled, toggleSfx } = useSfx();
  const shouldReduceMotion = useReducedMotion();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const returnFocusRef = useRef(null);

  const runItem = useCallback(
    (item) => {
      if (!item) return;
      playSnap();
      if (item.action === 'sfx') {
        toggleSfx();
        onClose();
        return;
      }
      if (item.action === 'theme') {
        setTheme(theme === 'palace' ? 'endfield' : 'palace');
        onClose();
        return;
      }
      if (item.action === 'random') {
        const pick = characters[Math.floor(Math.random() * characters.length)];
        onClose();
        if (pick) navigate(`/archive?entry=${pick.number}`);
        return;
      }
      if (item.to) {
        onClose();
        navigate(item.to);
      }
    },
    [navigate, onClose, toggleSfx, theme],
  );

  const allItems = useMemo(() => {
    const nextTheme = theme === 'palace' ? 'endfield' : 'palace';
    const actions = [
      {
        id: 'act-random',
        group: copy.cmd.groups.actions,
        code: 'RND',
        title: copy.cmd.actions.randomTitle,
        sub: copy.cmd.actions.randomSub,
        search: 'random shuffle acak dossier operator',
        action: 'random',
      },
      {
        id: 'act-sfx',
        group: copy.cmd.groups.actions,
        code: sfxEnabled ? 'ON' : 'OFF',
        title: copy.cmd.actions.sfxTitle(sfxEnabled),
        sub: copy.cmd.actions.sfxSub,
        search: 'sfx sound audio mute unmute suara chimes',
        action: 'sfx',
      },
      {
        id: 'act-theme',
        group: copy.cmd.groups.actions,
        code: 'UI',
        title: copy.cmd.actions.themeTitle(THEME_LABELS[nextTheme]),
        sub: copy.cmd.actions.themeSub(THEME_LABELS[theme]),
        search: 'theme style palace endfield dark light ganti tema',
        action: 'theme',
      },
      {
        id: 'nav-home',
        group: copy.cmd.groups.routes,
        code: 'SEC-00',
        title: `Home · ${copy.nav.home}`,
        sub: copy.home.kicker,
        search: 'home overview poster index foyer',
        to: '/',
      },
      {
        id: 'nav-archive',
        group: copy.cmd.groups.routes,
        code: 'SEC-01',
        title: `Archive · ${copy.nav.archive}`,
        sub: `${characters.length} dossiers`,
        search: 'archive operators characters gallery case files portraits',
        to: '/archive',
      },
      {
        id: 'nav-banners',
        group: copy.cmd.groups.routes,
        code: 'SEC-01B',
        title: `Archive · ${copy.archive.tabs[1]}`,
        sub: `${banners.length} records`,
        search: 'archive banners graphics posters',
        to: '/archive?tab=banner',
      },
      {
        id: 'nav-projects',
        group: copy.cmd.groups.routes,
        code: 'SEC-02',
        title: `Projects · ${copy.nav.projects}`,
        sub: copy.projects.eyebrow,
        search: 'projects deploys apps code kaset gacha neera eri mota workshop',
        to: '/projects',
      },
      {
        id: 'nav-about',
        group: copy.cmd.groups.routes,
        code: 'SEC-03',
        title: `About · ${copy.nav.about}`,
        sub: copy.about.eyebrow,
        search: 'about creator chelo profile socials curator',
        to: '/about',
      },
    ];

    const charItems = characters.map((c) => ({
      id: `char-${c.number}`,
      group: copy.cmd.groups.operators,
      code: copy.card.entry(c.number),
      title: c.name,
      sub: c.quote,
      color: c.color,
      search: `${c.number} ${c.name} ${c.quote || ''}`,
      to: `/archive?entry=${c.number}`,
    }));

    const bannerItems = banners.map((b) => ({
      id: `banner-${b.id}`,
      group: copy.cmd.groups.banners,
      code: copy.card.banner(String(b.id).padStart(3, '0')),
      title: b.title,
      sub: b.description,
      color: b.color,
      search: `${b.id} ${b.title} ${b.description || ''}`,
      to: `/archive?tab=banner&banner=${b.id}`,
    }));

    return [...actions, ...charItems, ...bannerItems];
  }, [sfxEnabled, theme, copy]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      // Show actions, routes, and a quick preview of the latest entries when empty.
      return allItems.slice(0, 14);
    }
    return allItems.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.search.toLowerCase().includes(q),
    );
  }, [allItems, query]);

  const clampedActive = filtered.length ? Math.min(activeIndex, filtered.length - 1) : 0;

  // Track focus restoration and lock body scroll while open.
  useEffect(() => {
    if (!open) return;
    returnFocusRef.current = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const raf = requestAnimationFrame(() => inputRef.current?.focus());

    return () => {
      cancelAnimationFrame(raf);
      document.body.style.overflow = prevOverflow;
      returnFocusRef.current?.focus?.();
    };
  }, [open]);

  // Keep the highlighted item scrolled into view.
  useEffect(() => {
    if (!open) return;
    const el = listRef.current?.querySelector(`[data-idx="${clampedActive}"]`);
    el?.scrollIntoView({ block: 'nearest' });
  }, [open, clampedActive]);

  const handleClose = useCallback(() => {
    playClose();
    setQuery('');
    setActiveIndex(0);
    onClose();
  }, [onClose]);

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      handleClose();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!filtered.length) return;
      playTick();
      setActiveIndex((i) => (i + 1) % filtered.length);
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!filtered.length) return;
      playTick();
      setActiveIndex((i) => (i - 1 + filtered.length) % filtered.length);
      return;
    }
    if (e.key === 'Enter' && filtered[clampedActive]) {
      e.preventDefault();
      const target = filtered[clampedActive];
      setQuery('');
      setActiveIndex(0);
      runItem(target);
    }
  };

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="cmd"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: dur.micro }}
          onClick={(e) => {
            if (e.target === e.currentTarget) handleClose();
          }}
        >
          <motion.div
            className="cmd__panel"
            role="dialog"
            aria-modal="true"
            aria-label="Terminal command palette"
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
            animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
            transition={{ duration: dur.ui, ease: ease.out }}
            onKeyDown={handleKeyDown}
          >
            {/* Corner handles */}
            <span className="cmd__h cmd__h--tl" aria-hidden="true" />
            <span className="cmd__h cmd__h--tr" aria-hidden="true" />
            <span className="cmd__h cmd__h--bl" aria-hidden="true" />
            <span className="cmd__h cmd__h--br" aria-hidden="true" />

            <div className="cmd__header">
              <span className="cmd__title">{copy.cmd.title}</span>
              <button
                type="button"
                className="cmd__close"
                onClick={handleClose}
                aria-label="Close command palette"
              >
                ESC
              </button>
            </div>

            <div className="cmd__input-row">
              <span className="cmd__prompt" aria-hidden="true">&gt;_</span>
              <input
                ref={inputRef}
                id="cmd-search"
                name="cmd-search"
                type="text"
                className="cmd__input"
                placeholder={copy.cmd.placeholder}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                aria-label="Search commands and archive entries"
              />
              {query && (
                <button
                  type="button"
                  className="cmd__clear"
                  onClick={() => {
                    setQuery('');
                    setActiveIndex(0);
                    inputRef.current?.focus();
                  }}
                  aria-label="Clear query"
                >
                  ✕
                </button>
              )}
            </div>

            <div className="cmd__list" ref={listRef} role="listbox" aria-label="Results">
              {filtered.length === 0 ? (
                <div className="cmd__empty">
                  <span className="cmd__empty-code">{copy.cmd.emptyCode}</span>
                  <span>{copy.cmd.emptyText(query)}</span>
                </div>
              ) : (
                filtered.map((item, idx) => {
                  const isActive = idx === clampedActive;
                  const showGroup = idx === 0 || filtered[idx - 1].group !== item.group;
                  return (
                    <div key={item.id}>
                      {showGroup && (
                        <div className="cmd__group" aria-hidden="true">
                          {theme === 'palace' ? item.group : `// ${item.group}`}
                        </div>
                      )}
                      <button
                        type="button"
                        data-idx={idx}
                        role="option"
                        aria-selected={isActive}
                        className={`cmd__item${isActive ? ' cmd__item--active' : ''}`}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => {
                          setQuery('');
                          setActiveIndex(0);
                          runItem(item);
                        }}
                      >
                        <span className="cmd__item-left">
                          {item.color ? (
                            <span
                              className="cmd__swatch"
                              style={{ background: item.color }}
                              aria-hidden="true"
                            />
                          ) : (
                            <span className="cmd__code">{item.code}</span>
                          )}
                          <span className="cmd__item-copy">
                            <span className="cmd__item-title">{item.title}</span>
                            {item.sub && (
                              <span className="cmd__item-sub">{item.sub}</span>
                            )}
                          </span>
                        </span>
                        <span className="cmd__item-right">
                          {item.color && <span className="cmd__code-dim">{item.code}</span>}
                          <span className="cmd__enter" aria-hidden="true">↵</span>
                        </span>
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            <div className="cmd__footer">
              <span>{copy.cmd.footer}</span>
              <span>{copy.cmd.records(filtered.length, allItems.length)}</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
