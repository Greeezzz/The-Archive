import { THEMES, THEME_LABELS, setTheme, useTheme } from '../lib/theme';
import './ThemeSwitch.css';

/** Segmented control: pick which visual system the whole site renders in. */
export default function ThemeSwitch({ className = '' }) {
  const theme = useTheme();

  return (
    <div className={`theme-switch ${className}`} role="group" aria-label="Site style">
      <span className="theme-switch__label" aria-hidden="true">Style</span>
      {THEMES.map((t) => (
        <button
          key={t}
          type="button"
          className={`theme-switch__opt ${theme === t ? 'is-active' : ''}`}
          aria-pressed={theme === t}
          onClick={(e) => setTheme(t, { x: e.clientX, y: e.clientY })}
        >
          {THEME_LABELS[t]}
        </button>
      ))}
    </div>
  );
}
