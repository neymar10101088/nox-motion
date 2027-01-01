import {
  useEffect,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type ReactNode,
} from 'react';
import { Icon, type Glyph } from './Icon';
import { useT } from './model';
import type { ThemeName } from '../src/engine/schema';

export function Tool({
  icon,
  label,
  size = 18,
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  icon: Glyph;
  label: string;
  size?: number;
}) {
  return (
    <button
      type="button"
      className={'tool ' + className}
      title={label}
      aria-label={label}
      {...props}
    >
      <Icon name={icon} size={size} />
    </button>
  );
}
export function Switch({
  on,
  label,
  icon,
  toggle,
  disabled,
}: {
  on: boolean;
  label: string;
  icon?: Glyph;
  toggle: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      disabled={disabled}
      className="switch-row"
      onClick={toggle}
    >
      {icon && <Icon name={icon} size={17} />}
      <span>{label}</span>
      <i className="toggle">
        <b />
      </i>
    </button>
  );
}
export function Modal({
  label,
  children,
  close,
  wide = false,
}: {
  label: string;
  children: ReactNode;
  close: () => void;
  wide?: boolean;
}) {
  const t = useT();
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={'modal ' + (wide ? 'wide' : '')}
      aria-labelledby={id}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="modal-inside">
        <div className="modal-top">
          <h2 id={id}>{label}</h2>
          <Tool icon="close" label={t('关闭', 'Close')} onClick={close} />
        </div>
        {children}
      </div>
    </dialog>
  );
}

export function Field({
  label,
  value,
  onCommit,
  lines,
  limit,
  type = 'text',
  step,
  disabled,
  hint,
}: {
  label: string;
  value: string | number;
  onCommit: (val: string) => boolean | void;
  lines?: number;
  limit?: number;
  type?: 'text' | 'number';
  step?: number;
  disabled?: boolean;
  hint?: string;
}) {
  const [raw, set] = useState(String(value));
  const prev = String(value);
  useEffect(() => set(prev), [prev]);
  const input = {
    value: raw,
    maxLength: limit,
    disabled,
    placeholder: hint,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      set(e.currentTarget.value),
    onBlur: () => {
      if (raw !== prev) {
        if (onCommit(raw) === false) set(prev);
        else set(raw.trim());
      }
    },
    onKeyDown: (e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      if (e.nativeEvent.isComposing) return;
      if (e.key === 'Escape') {
        set(prev);
        e.preventDefault();
        e.stopPropagation();
      }
      if (e.key === 'Enter' && (!lines || e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        e.currentTarget.blur();
      }
    },
  };
  return (
    <label className="field">
      <span>{label}</span>
      {lines ? <textarea rows={lines} {...input} /> : <input type={type} step={step} {...input} />}
    </label>
  );
}

export function Level({
  label,
  value,
  onCommit,
  disabled = false,
}: {
  label: string;
  value: number;
  onCommit: (n: number) => void;
  disabled?: boolean;
}) {
  const [drag, setDrag] = useState<number | null>(null);
  const percent = Math.round((drag ?? value) * 100);
  const finish = () => {
    if (drag !== null && drag !== value) onCommit(drag);
    setDrag(null);
  };
  return (
    <div className="level">
      <span>{label}</span>
      <input
        type="range"
        aria-label={label}
        min={0}
        max={100}
        value={percent}
        disabled={disabled}
        style={{
          background: `linear-gradient(to right, var(--lilac) ${percent}%,var(--line2) ${percent}%)`,
        }}
        onChange={(e) => setDrag(Number(e.currentTarget.value) / 100)}
        onPointerUp={finish}
        onKeyUp={finish}
        onBlur={finish}
      />
      <output>{percent}%</output>
    </div>
  );
}

export function ThemeArt({ name }: { name: ThemeName }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const nox = name === 'nox-violet',
    paper = name === 'editorial-warm',
    cool = name === 'cyber-clean';
  const pair = nox
    ? ['#9b6bec', '#d6afff']
    : paper
      ? ['#e3a16b', '#b74c31']
      : cool
        ? ['#4da3ff', '#185add']
        : ['#2578f1', '#81f7e0'];
  return (
    <svg className="theme-art" viewBox="0 0 150 82" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={'w' + id} x1="0" y1="1" x2="1" y2="0">
          <stop stopColor={pair[0]} />
          <stop offset="1" stopColor={pair[1]} />
        </linearGradient>
      </defs>
      {paper ? (
        <g transform="rotate(-23 90 30)">
          <circle cx="95" cy="9" r="23" fill="#d36740" />
          {Array.from({ length: 14 }, (_, i) => (
            <path
              key={i}
              d={`M17 ${24 + i * 3}Q70 ${-14 + i * 3} 101 ${22 + i * 3} T185 ${10 + i * 3}`}
              stroke={i % 4 ? '#a1422c' : '#da8c62'}
              fill="none"
              strokeWidth=".85"
              opacity=".66"
            />
          ))}
        </g>
      ) : cool ? (
        <g>
          {Array.from({ length: 17 }, (_, i) => (
            <path
              key={i}
              d={`M${i * 10} 0V82M0 ${i * 10}h150`}
              fill="none"
              stroke="#427cbb"
              strokeWidth=".35"
              opacity=".32"
            />
          ))}
          {Array.from({ length: 24 }, (_, i) => (
            <ellipse
              key={i}
              cx="101"
              cy="21"
              rx="50"
              ry="18"
              fill="none"
              stroke={'url(#w' + id + ')'}
              opacity=".8"
              strokeWidth=".8"
              transform={`rotate(${i * 4 - 78} 101 21)`}
            />
          ))}
        </g>
      ) : (
        <g>
          {Array.from({ length: 40 }, (_, i) => (
            <path
              key={i}
              d={
                nox
                  ? `M-7 ${42 + i * 0.86} C24 ${35 - i * 0.8} 47 ${26 + i * 1.4} 84 ${8 + i * 0.77} S128 ${20 + i * 0.6} 165 ${-24 + i * 2.25}`
                  : `M-6 ${21 + i * 0.78} Q37 ${37 + i * 0.93} 80 ${11 + i * 0.86} T163 ${-5 + i * 1.3}`
              }
              fill="none"
              stroke={'url(#w' + id + ')'}
              strokeWidth={1}
              opacity={0.09 + 0.79 * ((i % 14) / 14) ** 2}
            />
          ))}
          {nox && (
            <path
              d="M37 9Q38 15 43 16Q38 17 37 23Q36 17 31 16Q36 15 37 9M117 31Q118 35 121 36Q118 37 117 40Q116 37 113 36Q116 35 117 31"
              fill="#eedbff"
            />
          )}
        </g>
      )}
    </svg>
  );
}
