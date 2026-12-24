import { useEffect, useRef } from 'react';
import { Crosshair } from './lines';
import { useCopy } from '../lib/copy';
import './PageFrame.css';

export default function PageFrame({ onOpenCmd }) {
  const c = useCopy();
  const scrollRef = useRef(null);
  const formatScrollRef = useRef(c.frame.scroll);

  useEffect(() => {
    formatScrollRef.current = c.frame.scroll;
    if (scrollRef.current) {
      scrollRef.current.textContent = c.frame.scroll(Math.round(window.scrollY));
    }
  }, [c]);

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      rafId = 0;
      if (scrollRef.current) {
        scrollRef.current.textContent = formatScrollRef.current(Math.round(window.scrollY));
      }
    };
    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <>
      <aside className="console-rail" aria-hidden="true">
        <div className="console-rail__top">
          <Crosshair />
          <span className="console-rail__line" />
        </div>
        <div className="console-rail__middle">
          <span className="console-rail__rot">{c.frame.rail}</span>
        </div>
        <div className="console-rail__bottom">
          <span className="console-rail__dot" />
        </div>
      </aside>

      <footer className="console-bottom-bar">
        <div className="console-bottom-bar__left">
          <span>{c.frame.left[0]}</span>
          <span className="console-bottom-bar__sep" aria-hidden="true">/</span>
          <span>{c.frame.left[1]}</span>
          {onOpenCmd && (
            <>
              <span className="console-bottom-bar__sep console-bottom-bar__cmd-sep" aria-hidden="true">/</span>
              <button
                type="button"
                className="console-bottom-bar__cmd"
                onClick={onOpenCmd}
                aria-label="Open terminal command palette"
              >
                CTRL+K // TERMINAL
              </button>
            </>
          )}
        </div>
        <div className="console-bottom-bar__right" aria-hidden="true">
          <span className="console-bottom-bar__scroll" ref={scrollRef}>{c.frame.scroll(0)}</span>
          <span className="console-bottom-bar__cell">{c.frame.cell}</span>
        </div>
      </footer>
    </>
  );
}
