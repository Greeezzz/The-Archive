import { useEffect, useRef } from 'react';
import { Crosshair } from './lines';
import './PageFrame.css';

export default function PageFrame({ onOpenCmd }) {
  const scrollRef = useRef(null);

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      rafId = 0;
      if (scrollRef.current) {
        scrollRef.current.textContent = `SCROLL: ${Math.round(window.scrollY)}PX`;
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
          <span className="console-rail__rot">THE ARCHIVE // TERMINAL</span>
        </div>
        <div className="console-rail__bottom">
          <span className="console-rail__dot" />
        </div>
      </aside>

      <footer className="console-bottom-bar">
        <div className="console-bottom-bar__left">
          <span>© 2026 CHELO</span>
          <span className="console-bottom-bar__sep" aria-hidden="true">/</span>
          <span>SYS.ONLINE</span>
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
          <span className="console-bottom-bar__scroll" ref={scrollRef}>SCROLL: 0PX</span>
          <span className="console-bottom-bar__cell">ARCHIVE STAGE v2.4</span>
        </div>
      </footer>
    </>
  );
}
