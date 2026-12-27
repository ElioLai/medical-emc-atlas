import { useState } from 'react';
import { principles } from './principles';
import type { Concept, Translator } from './model';

const ink = '#294765',
  b = '#007ba5',
  o = '#b75312',
  g = '#71869b',
  pale = '#b8c8d5';
const sin = Math.sin,
  pi = Math.PI;
function path(fn: (t: number) => number, x0 = 15, w = 270) {
  return Array.from(
    { length: 241 },
    (_, i) => (i ? 'L' : 'M') + (x0 + (w * i) / 240).toFixed(2) + ' ' + fn(i / 240).toFixed(2),
  ).join(' ');
}
const line = (fn: (t: number) => number, c = b, dash = false, x = 15, w = 270) => (
  <path d={path(fn, x, w)} stroke={c} strokeDasharray={dash ? '4 4' : undefined} />
);
const note = (x: number, y: number, text: string, c = ink, anchor: 'middle' | 'end' | 'start' = 'middle') => (
  <text x={x} y={y} fill={c} fontSize={12.2} stroke="none" textAnchor={anchor} fontWeight={560}>
    {text}
  </text>
);
function Drawing({ id, on, t }: { id: Concept; on: boolean; t: Translator }) {
  const n = (z: string, e: string) => t([z, e]);
  const wave = (k: number, x: number) => sin(k * 2 * pi * x);
  const axis = (y: number, x = 15, w = 270) => <path d={`M${x} ${y}h${w}`} stroke={pale} strokeWidth={1} />;
  const two = (a: string, c: string) => (
    <>
      {axis(30)}
      {axis(92)}
      {note(16, 12, a, b, 'start')}
      {note(16, 74, c, o, 'start')}
    </>
  );
  const ends = (u: string, v: string) => (
    <>
      {note(15, 127, u, b, 'start')}
      {note(286, 127, v, o, 'end')}
    </>
  );
  const grid = (title: string, x = n('时间', 'Time')) => (
    <>
      {axis(105)}
      <path d="M15 105V19" stroke={pale} strokeWidth={1} />
      {note(15, 12, title, b, 'start')}
      {note(286, 125, x, ink, 'end')}
    </>
  );
  const arc = (d: string, c = b, dash = false) => (
    <path d={d} stroke={c} strokeDasharray={dash ? '4 4' : undefined} />
  );
  const dot = (x: number, y: number, r = 4, c = o) => (
    <circle cx={x} cy={y} r={r} fill={c} stroke="white" strokeWidth="1.4" />
  );
  const bar = (x: number, height: number, c = b, y = 105, w = 15) => (
    <rect
      x={x - w / 2}
      y={y - height}
      width={w}
      height={height}
      rx={Math.min(3, height / 2)}
      fill={c}
      stroke="none"
    />
  );
  const pulse = (x: number, w: number, h: number, base: number = 103) => (
    <path d={`M15 ${base}H${x}v-${h}h${w}v${h}H285`} fill="#0599bc15" stroke={b} />
  );
  function draw() {
    switch (id) {
      case 'balance': {
        const k = on ? 0.4 : 1;
        return <>
          {two(n('线对电压', 'Pair voltages'), n('共模分量', 'Common mode'))}
          {line(x => 32 - 17 * wave(3, x))}
          {line(x => 32 + 17 * k * wave(3, x), o, true)}
          {line(x => 92 - 17 * (1 - k) / 2 * wave(3, x), '#00866d')}
          {note(284, 124, '(V₁ + V₂) / 2', ink, 'end')}
        </>;
      }
      case 'correction': {
        return <>
          {note(15, 14, n('电压电平', 'Voltage level') + ' · dBµV', ink, 'start')}
          <rect x="15" y="44" width="168" height="31" fill={b} />
          <rect x="183" y="44" width="35" height="31" fill="#00866d" />
          {on && <rect x="218" y="44" width="35" height="31" fill={o} />}
          {note(99, 64, '48', 'white')}
          {note(200.5, 64, '+10', 'white')}
          {on && note(235.5, 64, '+10', 'white')}
          {note(15, 108, on ? '48 + 10 + 10 = 68 dBµV' : '48 + 10 = 58 dBµV', on ? o : ink, 'start')}
        </>;
      }
      case 'paths': {
        const arrow = (y: number, right: boolean, c: string) => (
          <g stroke={c} strokeWidth={3}>
            <path d={right ? 'M35 ' + y + 'H258l-8 -6m8 6l-8 6' : 'M258 ' + y + 'H35l8 -6m-8 6l8 6'} />
          </g>
        );
        return (
          <>
            {note(150, 14, n('两根导线穿过同一探头', 'One probe around both wires'))}
            <ellipse cx="150" cy="62" rx="18" ry="37" fill="#738fa21a" stroke={g} />
            {arrow(46, true, b)}
            {arrow(78, on, o)}
            {note(20, 50, 'I₁', b)}
            {note(20, 82, 'I₂', o)}
            {note(150, 121, on ? 'I₁ + I₂ = 2I' : 'I₁ + I₂ = 0', o)}
          </>
        );
      }
      case 'terminal':
        return (
          <>
            {note(150, 14, n('相对同一参考点的电位变化', 'Change from one reference'))}
            {axis(94)}
            {bar(56, 60, b, 94, 40)}
            {on ? bar(140, 60, b, 94, 40) : dot(140, 94, 3, b)}
            {on ? dot(237, 94, 3, o) : bar(237, 60, o, 94, 40)}
            {note(56, 115, 'ΔV₁', b)}
            {note(140, 115, 'ΔV₂', b)}
            {note(237, 115, 'ΔV₁ − ΔV₂', o)}
          </>
        );
      case 'detector': {
        const count = on ? 6 : 3,
          w = 16,
          h = 66;
        const y = 103 - (h * w * count) / 270;
        return (
          <>
            {grid(n('脉冲包络', 'Pulse envelope'))}
            {Array.from({ length: count }, (_, i) => (
              <rect
                key={i}
                x={24 + (i * 270) / count}
                y={103 - h}
                width={w}
                height={h}
                stroke={b}
                fill="#e0eef6"
              />
            ))}
            {arc('M15 ' + y + 'H285', o, true)}
            {note(284, 25, n('峰值不变', 'Constant peak'), ink, 'end')}
          </>
        );
      }
      case 'rays':
      case 'cm': {
        const phase = id === 'rays',
          factor = phase ? (on ? -1 : 1) : on ? 0.53 : 1;
        return (
          <>
            {two(n('两路叠画', 'Two paths'), phase ? n('合成', 'Sum') : n('差值', 'Difference'))}
            {line((x) => 31 - 15 * wave(3, x))}
            {line((x) => 31 - 15 * factor * wave(3, x), o, true)}
            {line((x) => 92 - (phase ? 10 * (1 + factor) : 34 * (1 - factor)) * wave(3, x), o)}
            {note(285, 124, phase ? 'E₁ + E₂' : 'V₁ − V₂', ink, 'end')}
          </>
        );
      }
      case 'wavelength':
        return (
          <>
            {axis(45)}
            {line((x) => 45 - 20 * wave(on ? 4 : 2, x))}
            {arc(`M15 14v-6h${on ? 67.5 : 135}v6`, g)}
            {note(on ? 97 : 165, 13, 'λ')}
            {arc('M15 92H113M182 92H285', g)}
            {arc('M114 92H181', o, true)}
            {note(148, 117, n('接缝长度不变', 'Same seam length'), o)}
          </>
        );
      case 'polar':
      case 'axis': {
        const field = id === 'axis';
        return (
          <>
            {[44, 71, 98].map((y) => (
              <g key={y} stroke={b}>
                <path d={`M28 ${y}H270l-8 -4m8 4l-8 4`} />
              </g>
            ))}
            {field ? (
              <ellipse
                cx="150"
                cy="71"
                rx={on ? 45 : 13}
                ry={on ? 10 : 42}
                stroke={o}
                fill="#d8712410"
                strokeWidth={3}
              />
            ) : (
              arc(on ? 'M150 24v94' : 'M85 71H215', o)
            )}
            {dot(150, 71)}
            {note(20, 14, field ? n('磁场 B', 'Field B') : n('电场 E', 'Field E'), b, 'start')}
            {note(283, 125, field ? n('回路', 'Loop') : n('接收方向', 'Receive axis'), o, 'end')}
          </>
        );
      }
      case 'antenna':
        return (
          <>
            {[40, 61, 82].map((y) => (
              <g key={y} stroke={b}>
                <path d={`M20 ${y}H280l-8 -4m8 4l-8 4`} />
              </g>
            ))}
            {arc(on ? 'M44 60H254' : 'M96 60H202', o)}
            {dot(on ? 44 : 96, 60)}
            {dot(on ? 254 : 202, 60)}
            {note(150, 15, n('沿导线的电场', 'Aligned field'), b)}
            {note(150, 117, on ? '2hₑ   →   2V' : 'hₑ   →   V', o)}
          </>
        );
      case 'loop': {
        const h = on ? 36 : 72;
        return (
          <>
            {Array.from({ length: 24 }, (_, i) => (
              <circle
                key={i}
                cx={39 + (i % 8) * 31}
                cy={29 + Math.floor(i / 8) * 30}
                r={2}
                fill={b}
                stroke="none"
              />
            ))}
            <rect x="27" y={59 - h / 2} width={243} height={h} rx="5" stroke={o} fill="#c5661610" />
            {ends(n('垂直纸面的场', 'Field out of page'), on ? 'A / 2' : 'A')}
          </>
        );
      }
      case 'emission':
        return (
          <>
            {two(n('电流', 'Current'), n('端口电压', 'Port voltage'))}
            {line((x) => 30 - (on ? 8 : 16) * wave(4, x))}
            {line((x) => 92 - (on ? 8 : 16) * wave(4, x), o)}
            {note(280, 126, on ? '−6 dB' : '0 dB', ink, 'end')}
          </>
        );
      case 'spectrum':
        return (
          <>
            {grid(n('相对幅度', 'Relative amplitude'), n('频率', 'Frequency'))}
            {Array.from({ length: on ? 4 : 8 }, (_, i) => (
              <g key={i}>{bar(15 + 31 * (i + 1) * (on ? 2 : 1), 76 / (1 + i * 0.33), i < 1 ? o : b, 105, 6)}</g>
            ))}
            {note(on ? 77 : 46, 123, on ? '2f₀' : 'f₀', o)}
          </>
        );
      case 'charge':
      case 'discharge': {
        const gap = id === 'discharge' && on ? 56 : 112;
        const cnt = id === 'charge' && on ? 8 : 4;
        return (
          <>
            {note(150, 14, n('同一电压', 'Same voltage'), ink)}
            <path d={`M${150 - gap / 2} 27v72 M${150 + gap / 2} 27v72`} stroke={g} strokeWidth={5} />
            {Array.from({ length: cnt }, (_, i) => (
              <g key={i}>
                {note(135 - gap / 2, 34 + (64 * i) / (cnt - 1), '+', b)}
                {note(165 + gap / 2, 34 + (64 * i) / (cnt - 1), '−', o)}
                {id === 'discharge' && (
                  <path
                    d={`M${157 - gap / 2} ${31 + i * 21}h${gap - 14}l-6 -3m6 3l-6 3`}
                    stroke={b}
                    strokeWidth={on ? 2.5 : 1.3}
                  />
                )}
              </g>
            ))}
            {note(
              150,
              123,
              id === 'discharge' ? (on ? 'd / 2   →   2E' : 'd   →   E') : on ? '2C   →   2Q' : 'C   →   Q',
              o,
            )}
          </>
        );
      }
      case 'decay':
        return (
          <>
            {grid(n('剩余电压', 'Residual voltage'))}
            {line((x) => 105 - 80 * Math.exp(-x * 5), pale, true)}
            {line((x) => 105 - 80 * Math.exp(-x * (on ? 2.5 : 5)))}
            {arc('M69 25V105', g, true)}
            {dot(69, 105 - 80 * Math.exp(on ? -0.5 : -1))}
            {note(69, 122, 'RC₀', g)}
          </>
        );
      case 'field':
        return (
          <>
            {grid(n('合成场幅度', 'Combined field magnitude'), n('位置', 'Position'))}
            {line((x) => 105 - 44 * Math.sqrt(1 + 0.72 ** 2 + 1.44 * Math.cos(x * pi * 7)), pale, true)}
            {line((x) => {
              const r = on ? 0.17 : 0.72;
              return 105 - 44 * Math.sqrt(1 + r * r + 2 * r * Math.cos(x * pi * 7));
            })}
          </>
        );
      case 'am':
      case 'envelope':
      case 'demod': {
        const gate = id === 'envelope',
          demod = id === 'demod';
        const env = (x: number) =>
          gate
            ? (x * 3) % 1 < (on ? 0.72 : 0.29)
              ? 1
              : 0
            : 0.65 + (on || demod ? 0.31 : 0) * Math.cos(4 * pi * x);
        return (
          <>
            {axis(demod ? 32 : 62)}
            {line((x) => (demod ? 32 : 62) - (demod ? 22 : 38) * env(x) * wave(30, x))}
            {line((x) => (demod ? 32 : 62) - (demod ? 22 : 38) * env(x), o, true)}
            {demod ? (
              <>
                {axis(108)}
                {line((x) => 108 - (on ? 38 : 0) * env(x) ** 2, o)}
                {note(280, 125, n('低通后', 'After low pass'), o, 'end')}
              </>
            ) : (
              ends(n('载波', 'Carrier'), n('包络', 'Envelope'))
            )}
          </>
        );
      }
      case 'impulse':
      case 'current':
        return (
          <>
            {grid(n('电流', 'Current'))}
            {pulse(54, on ? 81 : 162, on ? 76 : 38, 105)}
            {note(280, 17, n('等面积', 'Equal area'), o, 'end')}
          </>
        );
      case 'harmonic':
        return (
          <>
            {axis(62, 15, 171)}
            {line((x) => 62 - 32 * wave(2, x), pale, true, 15, 171)}
            {line((x) => 62 - 32 * (wave(2, x) + (on ? 0.38 : 0) * wave(6, x)), b, false, 15, 171)}
            {axis(97, 205, 80)}
            {bar(225, 68, b, 97)}
            {on && bar(266, 25.84, o, 97)}
            {note(225, 116, '1×', b)}
            {note(266, 116, '3×', o)}
            {note(16, 116, n('输入电流', 'Input current'), b, 'start')}
          </>
        );
      case 'variation':
      case 'duration': {
        const count = id === 'duration' && on ? 4 : 2;
        const active = (x: number) => (x * count) % 1 > 0.25 && (x * count) % 1 < 0.69;
        return (
          <>
            {two(n('负载电流', 'Load current'), n('供电点电压', 'Supply voltage'))}
            {line((x) => 44 - (active(x) ? 25 : 0))}
            {line((x) => 82 + (active(x) ? (id === 'variation' && on ? 31 : 15.5) : 0), o)}
            {note(284, 127, n('同一时间窗', 'Same window'), g, 'end')}
          </>
        );
      }
      case 'clamp':
        return (
          <>
            {grid(n('后级残压', 'Residual voltage'), '')}
            {bar(90, 40, b, 105, 46)}
            {bar(90, on ? 15 : 30, o, 65, 46)}
            {note(136, 56, n('连接电感', 'Lead term'), o, 'start')}
            {note(136, 86, n('器件钳位', 'Clamp term'), b, 'start')}
          </>
        );
      case 'energy': {
        const f = (x: number) => {
          const u = x * (on ? 1 : 2);
          return 105 - (u <= 1 ? 74 * Math.sin(pi * u) ** 2 : 0);
        };
        return (
          <>
            {grid(n('吸收功率', 'Absorbed power'))}
            <path d={path(f) + 'Z'} stroke={b} fill="#007ea61a" />
            {note(283, 26, on ? '2E' : 'E', o, 'end')}
          </>
        );
      }
      case 'dip': {
        const h = (x: number) => (x > 0.3 && x < 0.7 ? (on ? 0 : 0.5) : 1);
        return (
          <>
            {axis(65)}
            {line((x) => 65 - 36 * h(x) * wave(10, x))}
            {line((x) => 65 - 36 * h(x), o, true)}
            {ends(n('交流输入', 'AC input'), on ? n('剩余 0%', '0% left') : n('剩余 50%', '50% left'))}
          </>
        );
      }
      case 'hold':
        return (
          <>
            {grid(n('可用能量', 'Usable energy'))}
            {line((x) => Math.min(105, 26 + 99 * x), pale, true)}
            {line((x) => Math.min(105, 26 + 99 * x * (on ? 2 : 1)))}
            {dot(on ? 123 : 231, 105)}
            {note(on ? 123 : 231, 121, on ? 't / 2' : 't', o)}
          </>
        );
      case 'induce':
        return (
          <>
            {two(n('磁通', 'Flux'), n('感应电压', 'Induced voltage'))}
            {line((x) => 30 - 14 * wave(on ? 4 : 2, x))}
            {line((x) => 92 + (on ? 23 : 11.5) * Math.cos((on ? 8 : 4) * pi * x), o)}
          </>
        );
      case 'magnetic': {
        const f = (x: number) => 104 - 78 / Math.pow(1 + (3 * x) ** 2, 1.5);
        const x = on ? 0.59 : 0.14;
        return (
          <>
            {grid(n('轴向磁通密度', 'Axial flux density'), n('轴向距离', 'Axial distance'))}
            {line(f)}
            {arc(`M${15 + x * 270} 105V${f(x)}`, g, true)}
            {dot(15 + x * 270, f(x), 5)}
          </>
        );
      }
      case 'return':
      case 'coupling': {
        const short = id === 'return' && on,
          w = short ? 0.22 : 0.44;
        return (
          <>
            {two(
              id === 'return' ? n('电流', 'Current') : n('电位差', 'Voltage'),
              id === 'return' ? n('路径电压', 'Path voltage') : n('耦合电流', 'Coupled current'),
            )}
            {line((x) => 44 - 26 * Math.max(0, Math.min(1, (x - 0.16) / w)))}
            {line((x) => 104 - (x > 0.16 && x < 0.16 + w ? (on ? 30 : 15) : 0), o)}
          </>
        );
      }
      case 'selectivity': {
        const f = (x: number) => {
          let r = 4 * x + 0.01;
          return 105 - 78 / Math.sqrt(1 + 4 * (r - 1 / ((on ? 4 : 1) * r)) ** 2);
        };
        return (
          <>
            {grid(n('电流幅值', 'Current amplitude'), n('频率', 'Frequency'))}
            {line(f)}
            {dot(15 + (270 * ((on ? 0.5 : 1) - 0.01)) / 4, 27)}
            {note(on ? 48 : 82, 122, on ? 'f₀ / 2' : 'f₀', o)}
          </>
        );
      }
    }
  }
  return (
    <svg
      className="eft-sketch"
      viewBox="0 0 300 134"
      role="img"
      aria-label={t(principles[id].title) + ' · ' + t(on ? principles[id].b : principles[id].a)}
    >
      <g fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        {draw()}
      </g>
    </svg>
  );
}

export function Formula({ formula }: { formula: string }) {
  return (
    <div className="eft-equation">
      {formula
        .split(/(_[A-Za-z]+|\^\(3\/2\))/)
        .map((s, i) =>
          s.startsWith('_') ? <sub key={i}>{s.slice(1)}</sub> : s.startsWith('^') ? <sup key={i}>3/2</sup> : s,
        )}
    </div>
  );
}

export function Plot({ id, t }: { id: Concept; t: Translator }) {
  const [on, setOn] = useState(false);
  const p = principles[id];
  return (
    <figure className="eft-experiment" data-model={id}>
      <div className="eft-control" role="group" aria-label={t(p.title)}>
        {[p.a, p.b].map((s, i) => (
          <button type="button" key={i} aria-pressed={on === !!i} onClick={() => setOn(!!i)}>
            {t(s)}
          </button>
        ))}
      </div>
      <Drawing id={id} on={on} t={t} />
      <figcaption aria-live="polite">{t(on ? p.second : p.first)}</figcaption>
      <small>{t(['条件对比示意 · 非设备实测值', 'Illustrative comparison · no device data'])}</small>
    </figure>
  );
}
