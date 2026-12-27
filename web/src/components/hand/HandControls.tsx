import type { ReactNode } from 'react';
import type { State } from './rules';
type PickProps<T extends string> = {
  name: string;
  label: string;
  value: T;
  choices: [T, string][];
  choose: (v: T) => void;
};
export function Pick<T extends string>({ name, label, value, choices, choose }: PickProps<T>) {
  return (
    <div id={name} className={'pick pick-' + name} role="group" aria-label={label}>
      {choices.map(([key, text]) => (
        <button
          key={key}
          type="button"
          data-choice={key}
          aria-pressed={key === value}
          onClick={() => choose(key)}
        >
          {text}
        </button>
      ))}
    </div>
  );
}
export function Tool({
  title,
  action,
  children,
  active,
  id,
}: {
  title: string;
  action: () => void;
  children: ReactNode;
  active?: boolean;
  id?: string;
}) {
  return (
    <button
      type="button"
      id={id}
      className="tool"
      aria-label={title}
      title={title}
      aria-pressed={active}
      onClick={action}
    >
      {children}
    </button>
  );
}
export function ContactSection({ s }: { s: State }) {
  const { t, direct, insulated } = s;
  const depth = direct ? 1 : insulated ? 3 : 2;
  const layers = direct
    ? [t('导电接触点', 'Conductive contact')]
    : insulated
      ? [
          t('金属箔', 'Metal foil'),
          t('绝缘材料 ≤ 5 mm', 'Insulator ≤ 5 mm'),
          t('导电接触点', 'Conductive contact'),
        ]
      : [t('金属箔', 'Metal foil'), t('非导电接触面', 'Non-conductive surface')];
  const description = t('患者端剖面，自上而下为 ', 'Patient section from top to bottom. ') + layers.join(' · ');
  return (
    <svg className="section-view" role="img" aria-label={description} viewBox={'0 0 286 ' + (depth * 18 + 30)}>
      <text x="15" y="17" fill="#34475e" fontWeight="600">
        {t('接触面剖面', 'Section')}
      </text>
      <path d="M123 12H90Q84 12 84 18V27" stroke="#0671d9" fill="none" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="84" cy="27" r="3.4" fill="#0671d9" />
      <text x="131" y="16" fill="#0067ce" fontWeight="600">
        {t('接 M 端', 'To terminal M')}
      </text>
      {layers.map((label, i) => {
        const y = 29 + i * 18;
        const kind =
          direct || (insulated && i === 2) ? 'electrode' : i === 0 ? 'foil' : insulated ? 'separator' : 'sensor';
        const c = {
          foil: ['#d1dde9', '#879fb9'],
          sensor: ['#caf1ee', '#5fafab'],
          separator: ['#ffde9f', '#d49421'],
          electrode: ['#e8b664', '#b27a23'],
        }[kind];
        const x = kind === 'electrode' ? 38 : kind === 'foil' ? 23 : 15;
        return (
          <g key={kind}>
            <rect
              x={x}
              y={y}
              width={153 - x * 2}
              height="17"
              rx="2.8"
              fill={c[0]}
              stroke={c[1]}
              strokeWidth=".9"
            />
            <path d={'M' + (154 - x) + ' ' + (y + 8) + 'H153'} stroke="#92a7bb" strokeWidth="1" />
            <text x="160" y={y + 12} fill="#31465b">
              {label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
