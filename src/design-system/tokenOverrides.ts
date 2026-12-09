import { useEffect, useState } from 'react';

/**
 * Live token editing.
 * The Design System page lets you tweak any CSS custom property from tokens.css.
 * Edits are stored in localStorage and applied to :root on every page, so the
 * whole prototype updates instantly. "Export" produces a tokens.css snippet to
 * paste back into src/design-system/tokens.css and commit (= versioned change).
 */
const KEY = 'ds.tokenOverrides';
const EVENT = 'ds-token-overrides';

export type Overrides = Record<string, string>;

export function readOverrides(): Overrides {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{}');
  } catch {
    return {};
  }
}

export function writeOverrides(o: Overrides) {
  localStorage.setItem(KEY, JSON.stringify(o));
  window.dispatchEvent(new Event(EVENT));
}

function apply(o: Overrides) {
  const root = document.documentElement;
  // clear previously applied inline vars
  for (let i = root.style.length - 1; i >= 0; i--) {
    const p = root.style[i];
    if (p.startsWith('--')) root.style.removeProperty(p);
  }
  Object.entries(o).forEach(([k, v]) => root.style.setProperty(k, v));
}

export function useTokenOverrides() {
  const [o, setO] = useState<Overrides>(readOverrides);
  useEffect(() => {
    apply(o);
  }, [o]);
  useEffect(() => {
    const h = () => setO(readOverrides());
    window.addEventListener(EVENT, h);
    window.addEventListener('storage', h);
    return () => {
      window.removeEventListener(EVENT, h);
      window.removeEventListener('storage', h);
    };
  }, []);
  return o;
}

/** Reads all custom properties declared on :root in loaded stylesheets (= tokens.css). */
export function readDeclaredTokens(): { name: string; value: string; group: string }[] {
  const out: { name: string; value: string; group: string }[] = [];
  const seen = new Set<string>();
  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRuleList;
    try {
      rules = sheet.cssRules;
    } catch {
      continue;
    }
    for (const rule of Array.from(rules)) {
      if (!(rule instanceof CSSStyleRule) || rule.selectorText !== ':root') continue;
      for (let i = 0; i < rule.style.length; i++) {
        const name = rule.style[i];
        if (!name.startsWith('--') || seen.has(name)) continue;
        seen.add(name);
        out.push({ name, value: rule.style.getPropertyValue(name).trim(), group: name.split('-')[2] ?? 'other' });
      }
    }
  }
  return out;
}
