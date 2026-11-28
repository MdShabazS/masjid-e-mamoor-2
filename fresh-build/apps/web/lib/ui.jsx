'use client';
// Small shared pieces for the phone design: icons, slide-up sheets, status badges and filters.
import { useEffect, useId, useRef, useState } from 'react';

// Outline icons drawn on a 24 px grid (shapes after Lucide, ISC licence). Decorative only.
const PATHS = {
  home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  wallet: 'M3 7a2 2 0 0 1 2-2h13v4M3 7v11a2 2 0 0 0 2 2h15V9H5a2 2 0 0 1-2-2zm14 7h.01',
  work: 'M9 6V4h6v2M4 7h16v12H4zM4 12h16',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 9a7 7 0 0 1 14 0',
  back: 'M15 18l-6-6 6-6',
  chevron: 'M9 6l6 6-6 6',
  bell: 'M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8m4 12a2 2 0 0 0 4 0',
  plus: 'M12 5v14M5 12h14',
  close: 'M6 6l12 12M18 6 6 18',
};

export function Icon({ name, size = 22 }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}

/**
 * A form that slides up from the bottom when its button is tapped.
 * The content stays mounted while closed, so typed values survive a failed save.
 * It closes itself when its form is submitted; messages appear on the page underneath.
 */
export function ActionSheet({ label, title, floating = false, children }) {
  const [open, setOpen] = useState(false);
  const titleId = useId();
  const panel = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => event.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    document.body.classList.add('sheet-open');
    panel.current?.querySelector('input,select,textarea')?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.classList.remove('sheet-open');
    };
  }, [open]);
  return (
    <>
      <button
        type="button"
        className={floating ? 'fab' : 'quick-action'}
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <Icon name="plus" size={18} />
        {label}
      </button>
      <div className="sheet-backdrop" hidden={!open} onClick={() => setOpen(false)} />
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        hidden={!open}
        ref={panel}
        onSubmit={(event) => {
          if (event.target instanceof HTMLFormElement && event.target.checkValidity())
            setTimeout(() => setOpen(false), 150);
        }}
      >
        <div className="sheet-head">
          <span className="sheet-grip" aria-hidden="true" />
          <h2 id={titleId}>{title}</h2>
          <button
            type="button"
            className="sheet-close"
            aria-label="Close"
            onClick={() => setOpen(false)}
          >
            <Icon name="close" size={20} />
          </button>
        </div>
        <div className="sheet-body">{children}</div>
      </div>
    </>
  );
}

const TONES = {
  waiting: 'gold',
  submitted: 'gold',
  pending: 'gold',
  invited: 'gold',
  approved: 'gold',
  partially_paid: 'gold',
  completion_submitted: 'gold',
  paid: 'green',
  verified: 'green',
  settled: 'green',
  active: 'green',
  confirmed: 'green',
  accepted: 'green',
  attended: 'green',
  rejected: 'red',
  cancelled: 'red',
  declined: 'red',
  absent: 'red',
  deactivated: 'red',
  returned: 'red',
};

/** A coloured status label. `status` picks the colour; `children` is the words shown. */
export function Badge({ status, children }) {
  return <span className={`badge badge-${TONES[status] ?? 'grey'}`}>{children}</span>;
}

/** A row of filter chips; `options` is [{ value, label, count }]. */
export function FilterChips({ value, onChange, options, label = 'Show' }) {
  return (
    <div className="chips" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className={value === option.value ? 'chip on' : 'chip'}
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
          {option.count !== undefined && <span className="chip-count">{option.count}</span>}
        </button>
      ))}
    </div>
  );
}

/** One clear button on a card that opens its form in place (Pay now, Decide, Verify). */
export function CardAction({ label, children }) {
  return (
    <details className="card-action">
      <summary>{label}</summary>
      <div className="card-action-body">{children}</div>
    </details>
  );
}
