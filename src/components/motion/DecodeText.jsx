import { useState, useEffect, useRef } from 'react';
import { useTheme } from '../../lib/theme';

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/_+-[];:';

export default function DecodeText({
  text = '',
  duration = 600,
  delay = 0,
  className = '',
  as: Component = 'span',
}) {
  // Palace swaps the terminal glyph-scramble for a soft ink-wipe (pure CSS,
  // see palace.css). The text is never rewritten, so nothing flickers.
  const ink = useTheme() === 'palace';
  const [inkDone, setInkDone] = useState(false);
  const [displayText, setDisplayText] = useState(text);
  const [running, setRunning] = useState(false);
  const [prevText, setPrevText] = useState(text);
  const animRef = useRef(null);
  const timeoutRef = useRef(null);

  if (prevText !== text) {
    setPrevText(text);
    setDisplayText(text);
    setInkDone(false);
  }

  useEffect(() => {
    // Check reduced motion
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !text || ink) {
      return;
    }

    const startAnimation = () => {
      const length = text.length;
      const startTime = performance.now();
      setRunning(true);

      const frame = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const revealedCount = Math.floor(progress * length);

        let scrambled = '';
        for (let i = 0; i < length; i++) {
          if (text[i] === ' ' || text[i] === '\n') {
            scrambled += text[i];
          } else if (i < revealedCount) {
            scrambled += text[i];
          } else {
            scrambled += CHARS[Math.floor(Math.random() * CHARS.length)];
          }
        }

        setDisplayText(scrambled);

        if (progress < 1) {
          animRef.current = requestAnimationFrame(frame);
        } else {
          setDisplayText(text);
          setRunning(false);
        }
      };

      animRef.current = requestAnimationFrame(frame);
    };

    if (delay > 0) {
      timeoutRef.current = setTimeout(startAnimation, delay);
    } else {
      startAnimation();
    }

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [text, duration, delay, ink]);

  if (ink) {
    return (
      <Component
        key={text}
        className={`decode ${inkDone ? '' : 'decode--ink'} ${className}`.trim()}
        onAnimationEnd={(e) => e.target === e.currentTarget && setInkDone(true)}
        style={{
          '--ink-dur': `${Math.max(900, Math.round(duration * 1.6))}ms`,
          '--ink-delay': `${delay}ms`,
        }}
      >
        <span className="decode__ghost" aria-hidden="true">{text}</span>
        <span className="decode__text">{text}</span>
      </Component>
    );
  }

  return (
    <Component className={`decode ${className}`.trim()}>
      {/* Ghost reserves the final width (no layout shift while scrambling) and is
          hidden from paint and the a11y tree. The real text is painted once the
          scramble settles, and stays in the a11y tree the whole time. */}
      <span className="decode__ghost" aria-hidden="true">{text}</span>
      {running && (
        <span className="decode__live" aria-hidden="true">{displayText}</span>
      )}
      <span className={running ? 'visually-hidden' : 'decode__text'}>{text}</span>
    </Component>
  );
}
