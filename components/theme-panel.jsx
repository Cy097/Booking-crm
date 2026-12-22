'use client';
import { useEffect, useState } from 'react';

const STORAGE_KEY = 'bh-theme';
const ACCENTS = ['#b8505f', '#7c5cf0', '#2fae7a', '#3b8fe0', '#d9902f', '#e0577f', '#1fa6a0'];
const BASES = [
  ['warm', 'Warm charcoal', '#231e20'],
  ['midnight', 'Midnight blue', '#182033'],
  ['graphite', 'Graphite', '#1f1f1f'],
  ['black', 'Pure black', '#101010'],
  ['abyss', 'Abyss teal', '#10242a'],
  ['ember', 'Ember brown', '#211812'],
  ['forest', 'Forest green', '#15241b'],
  ['plum', 'Plum night', '#231829'],
  ['ink', 'Ink navy', '#1c1c30'],
  ['tablely', 'Charcoal', '#2a2a2a'],
];
const PRESETS = [
  ['Aurora', '#3fc7b0', 'abyss'],
  ['Ember', '#ff7a3d', 'ember'],
  ['Forest', '#5fbf6b', 'forest'],
  ['Orchid', '#c46bd9', 'plum'],
  ['Peach Ink', '#fd9660', 'ink', 'fill'],
  ['Tablely', '#ff6a1f', 'tablely', 'outline'],
];
const DEFAULT_THEME = { a: ACCENTS[0], b: 'warm', s: 'fill', m: 1 };

function applyTheme(theme) {
  const root = document.documentElement;
  root.style.setProperty('--accent', theme.a);
  root.dataset.base = theme.b;
  root.dataset.btn = theme.s;
  root.dataset.amoled = theme.m ? 'on' : 'off';
}

export default function ThemePanel() {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState(DEFAULT_THEME);

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      const next = { ...DEFAULT_THEME, ...stored };
      setTheme(next);
      applyTheme(next);
    } catch {
      applyTheme(DEFAULT_THEME);
    }
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const update = (patch) => {
    const next = { ...theme, ...patch };
    setTheme(next);
    applyTheme(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* storage blocked: the theme still applies for this session */
    }
  };

  return (
    <>
      <button
        type="button"
        className="btn"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="theme-panel"
      >
        <i className="fa-solid fa-palette" aria-hidden="true"></i> Theme
      </button>

      {open && (
        <aside className="tp" id="theme-panel" aria-label="Theme settings">
          <div className="tp-head">
            <strong>Appearance</strong>
            <button type="button" className="x-btn" onClick={() => setOpen(false)} aria-label="Close theme panel">
              <i className="fa-solid fa-xmark" aria-hidden="true"></i>
            </button>
          </div>

          <div>
            <span className="tp-title">Accent colour</span>
            <div className="sw">
              {ACCENTS.map((colour) => (
                <button
                  key={colour}
                  type="button"
                  style={{ background: colour }}
                  className={theme.a === colour ? 'on' : ''}
                  aria-label={`Accent ${colour}`}
                  aria-pressed={theme.a === colour}
                  onClick={() => update({ a: colour })}
                />
              ))}
            </div>
            <input
              type="color"
              value={theme.a}
              aria-label="Custom accent colour"
              style={{ marginTop: 8 }}
              onChange={(event) => update({ a: event.target.value })}
            />
          </div>

          <div>
            <span className="tp-title">Presets</span>
            <div className="bases">
              {PRESETS.map(([name, accent, base, buttonStyle]) => (
                <button
                  key={name}
                  type="button"
                  className={theme.a === accent && theme.b === base ? 'on' : ''}
                  aria-pressed={theme.a === accent && theme.b === base}
                  onClick={() => update({ a: accent, b: base, ...(buttonStyle ? { s: buttonStyle } : {}) })}
                >
                  <i style={{ background: accent }} aria-hidden="true"></i>{name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="tp-title">Surface</span>
            <div className="bases">
              {BASES.map(([id, label, swatch]) => (
                <button
                  key={id}
                  type="button"
                  className={theme.b === id ? 'on' : ''}
                  aria-pressed={theme.b === id}
                  onClick={() => update({ b: id })}
                >
                  <i style={{ background: swatch }} aria-hidden="true"></i>{label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="tp-title">Background</span>
            <div className="seg" role="group" aria-label="Background style">
              <button type="button" className={theme.m ? 'on' : ''} aria-pressed={Boolean(theme.m)} onClick={() => update({ m: 1 })}>
                AMOLED black
              </button>
              <button type="button" className={!theme.m ? 'on' : ''} aria-pressed={!theme.m} onClick={() => update({ m: 0 })}>
                Tinted
              </button>
            </div>
          </div>

          <div>
            <span className="tp-title">Buttons</span>
            <div className="seg" role="group" aria-label="Button style">
              <button type="button" className={theme.s === 'fill' ? 'on' : ''} aria-pressed={theme.s === 'fill'} onClick={() => update({ s: 'fill' })}>
                Filled
              </button>
              <button type="button" className={theme.s === 'outline' ? 'on' : ''} aria-pressed={theme.s === 'outline'} onClick={() => update({ s: 'outline' })}>
                Outlined
              </button>
            </div>
          </div>

          <button type="button" className="btn" onClick={() => update(DEFAULT_THEME)}>
            <i className="fa-solid fa-rotate-left" aria-hidden="true"></i> Reset theme
          </button>
        </aside>
      )}
    </>
  );
}
