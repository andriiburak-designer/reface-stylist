import { useEffect, useState, type RefObject } from 'react';
import './keyboard.css';

/**
 * iOS system keyboard mock (Figma "Keyboard" component, dark).
 * Shown in the desktop viewer when a text field inside the app viewport gets focus;
 * keys type into the focused field. On a real phone the OS keyboard is used instead.
 */
export const KEYBOARD_HEIGHT = 291;

const ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
type Field = HTMLInputElement | HTMLTextAreaElement;

function isTextField(el: Element | null): el is Field {
  if (!el) return false;
  if (el instanceof HTMLTextAreaElement) return true;
  return el instanceof HTMLInputElement && ['text', 'search', 'email', 'tel', 'url', 'password', ''].includes(el.type);
}

/** Sets a value on a React-controlled field so onChange fires. */
function setValue(el: Field, value: string) {
  const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, 'value')?.set?.call(el, value);
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

/**
 * Tracks focus of text fields inside `scope`. `screenKey` (the current screen id) lets it
 * notice a focused field that was unmounted by a navigation (no focusout fires then).
 */
export function useKeyboardTarget(scope: RefObject<HTMLElement>, enabled: boolean, screenKey?: string) {
  const [field, setField] = useState<Field | null>(null);
  useEffect(() => {
    if (!enabled) {
      setField(null);
      return;
    }
    const onIn = (e: FocusEvent) => {
      const t = e.target as Element;
      if (scope.current?.contains(t) && isTextField(t)) setField(t);
    };
    const onOut = () =>
      requestAnimationFrame(() => {
        const a = document.activeElement;
        if (!(a && scope.current?.contains(a) && isTextField(a))) setField(null);
      });
    // Like iOS: tapping a button while typing runs the button without dismissing the
    // keyboard first (otherwise the layout jumps under the pointer and the click misses).
    const onDown = (e: MouseEvent) => {
      const t = e.target as Element;
      const a = document.activeElement;
      if (!a || !isTextField(a) || !scope.current?.contains(t) || t.closest('.kb')) return;
      if (t.closest('button, [role="button"], a[href]') && !isTextField(t)) e.preventDefault();
    };
    document.addEventListener('focusin', onIn);
    document.addEventListener('focusout', onOut);
    document.addEventListener('mousedown', onDown, true);
    // a field that was autofocused before this effect ran
    const a = document.activeElement;
    if (a && scope.current?.contains(a) && isTextField(a)) setField(a);
    return () => {
      document.removeEventListener('focusin', onIn);
      document.removeEventListener('focusout', onOut);
      document.removeEventListener('mousedown', onDown, true);
    };
  }, [scope, enabled]);

  // after a screen change: drop the keyboard if its field is gone or no longer focused
  useEffect(() => {
    const t = window.setTimeout(() => {
      setField((f) => (f && f.isConnected && document.activeElement === f && !f.closest('[inert]') ? f : null));
    }, 0);
    return () => window.clearTimeout(t);
  }, [screenKey]);
  return field;
}

export function Keyboard({ field }: { field: Field | null }) {
  const [shift, setShift] = useState(false);
  const [numbers, setNumbers] = useState(false);

  // auto-capitalize at the start of the field
  useEffect(() => {
    if (field) setShift(field.value.length === 0 && field.type !== 'email');
  }, [field]);

  const type = (ch: string) => {
    if (!field) return;
    const start = field.selectionStart ?? field.value.length;
    const end = field.selectionEnd ?? field.value.length;
    const text = shift ? ch.toUpperCase() : ch;
    setValue(field, field.value.slice(0, start) + text + field.value.slice(end));
    field.setSelectionRange(start + text.length, start + text.length);
    if (shift) setShift(false);
  };
  const del = () => {
    if (!field) return;
    const start = field.selectionStart ?? field.value.length;
    const end = field.selectionEnd ?? field.value.length;
    const from = start === end ? Math.max(0, start - 1) : start;
    setValue(field, field.value.slice(0, from) + field.value.slice(end));
    field.setSelectionRange(from, from);
    if (from === 0) setShift(true);
  };
  const enter = () => {
    if (!field) return;
    field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    if (field instanceof HTMLInputElement) field.blur();
  };

  // keep focus in the field while pressing keys
  const press = (fn: () => void) => ({
    onMouseDown: (e: React.MouseEvent) => {
      e.preventDefault();
      fn();
    },
  });

  const rows = numbers ? ['1234567890', '-/:;()$&@"', '.,?!\''] : ROWS;

  return (
    <div className="kb" aria-hidden>
      <div className="kb__rows">
        <div className="kb__row">{[...rows[0]].map((c) => <button key={c} className="kb__key" {...press(() => type(c))}>{shift ? c.toUpperCase() : c}</button>)}</div>
        <div className={`kb__row ${numbers ? '' : 'kb__row--inset'}`}>{[...rows[1]].map((c) => <button key={c} className="kb__key" {...press(() => type(c))}>{shift ? c.toUpperCase() : c}</button>)}</div>
        <div className="kb__row kb__row--3">
          <button className={`kb__key kb__key--fn ${shift ? 'is-on' : ''}`} {...press(() => setShift((s) => !s))} aria-label="Shift">
            <svg width="22" height="20" viewBox="0 0 22 20" fill={shift ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"><path d="M11 2 2 11h5v7h8v-7h5L11 2Z" /></svg>
          </button>
          <div className="kb__row kb__row--letters">{[...rows[2]].map((c) => <button key={c} className="kb__key" {...press(() => type(c))}>{shift ? c.toUpperCase() : c}</button>)}</div>
          <button className="kb__key kb__key--fn" {...press(del)} aria-label="Delete">
            <svg width="24" height="18" viewBox="0 0 24 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round"><path d="M8 1h13a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H8L1 9l7-8Z" /><path d="m12 6 6 6m0-6-6 6" /></svg>
          </button>
        </div>
        <div className="kb__row">
          <button className="kb__key kb__key--wide kb__key--fn kb__key--abc" {...press(() => setNumbers((n) => !n))}>{numbers ? 'ABC' : '123'}</button>
          <button className="kb__key kb__key--space" {...press(() => type(' '))} aria-label="Space" />
          <button className="kb__key kb__key--wide kb__key--return" {...press(enter)} aria-label="Return">
            <svg width="22" height="18" viewBox="0 0 22 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20 2v7a3 3 0 0 1-3 3H3m0 0 4.5-4.5M3 12l4.5 4.5" /></svg>
          </button>
        </div>
      </div>
      <div className="kb__extras">
        <svg width="27" height="27" viewBox="0 0 27 27" fill="none" stroke="rgba(255,255,255,.73)" strokeWidth="1.6"><circle cx="13.5" cy="13.5" r="12" /><circle cx="9.5" cy="11" r="1.3" fill="rgba(255,255,255,.73)" stroke="none" /><circle cx="17.5" cy="11" r="1.3" fill="rgba(255,255,255,.73)" stroke="none" /><path d="M8 16a6.5 6.5 0 0 0 11 0" strokeLinecap="round" /></svg>
        <svg width="19" height="28" viewBox="0 0 19 28" fill="none" stroke="rgba(255,255,255,.73)" strokeWidth="1.6" strokeLinecap="round"><rect x="5.5" y="1" width="8" height="16" rx="4" /><path d="M1.5 13a8 8 0 0 0 16 0M9.5 21v6" /></svg>
      </div>
    </div>
  );
}
