import { useState, useEffect } from 'react';
import { Crosshair } from './lines';
import { useCopy } from '../lib/copy';
import './PageFrame.css';

export default function PageFrame() {
  const c = useCopy();
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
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

      <footer className="console-bottom-bar" aria-hidden="true">
        <div className="console-bottom-bar__left">
          <span>{c.frame.left[0]}</span>
          <span className="console-bottom-bar__sep">/</span>
          <span>{c.frame.left[1]}</span>
        </div>
        <div className="console-bottom-bar__right">
          <span className="console-bottom-bar__scroll">{c.frame.scroll(Math.round(scrollY))}</span>
          <span className="console-bottom-bar__cell">{c.frame.cell}</span>
        </div>
      </footer>
    </>
  );
}
