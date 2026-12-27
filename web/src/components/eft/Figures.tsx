import { useState, type ReactNode } from 'react';
import type { Copy, Part } from './lesson';

const blue = '#007ea6';
const amber = '#ba5315';
const grey = '#8398ad';
const ink = '#264664';

function Sketch({ title, children, h = 112 }: { title: string; children: ReactNode; h?: number }) {
  return (
    <svg className="eft-sketch" viewBox={'0 0 304 ' + h} role="img" aria-label={title}>
      <g fill="none" stroke={blue} strokeWidth={2.1} strokeLinecap="round" strokeLinejoin="round">
        {children}
      </g>
    </svg>
  );
}

function Word({
  x,
  y,
  children,
  color = ink,
  align = 'middle',
}: {
  x: number;
  y: number;
  children: ReactNode;
  color?: string;
  align?: 'start' | 'end' | 'middle';
}) {
  return (
    <text x={x} y={y} fill={color} stroke="none" textAnchor={align} fontWeight="550" fontSize="13">
      {children}
    </text>
  );
}

function Arrow({ x, y, back = false }: { x: number; y: number; back?: boolean }) {
  return (
    <path
      transform={`translate(${x},${y}) scale(${back ? -1 : 1},1)`}
      d="M-6 -4L0 0 -6 4"
      stroke={back ? amber : blue}
    />
  );
}

function Pulses({
  x,
  y,
  count,
  step = 9,
  height = 32,
}: {
  x: number;
  y: number;
  count: number;
  step?: number;
  height?: number;
}) {
  return (
    <path
      transform={`translate(${x},${y})`}
      d={Array.from(
        { length: count },
        (_, i) => `M${i * step} 0l1.3 -${height} q1 ${height - 2} 5 ${height}`,
      ).join(' ')}
      strokeWidth={1.8}
    />
  );
}

function Network({ t, fast = true }: { t: Copy; fast?: boolean }) {
  return (
    <Sketch
      title={t(
        '电感串在供电侧，脉冲经电容耦合到受试侧',
        'Series inductance on the supply side, capacitive injection towards the EUT',
      )}
    >
      <path d="M21 79H68q0 -21 12 0q0 -21 12 0q0 -21 12 0q0 -21 12 0H279" stroke={fast ? grey : blue} />
      <path d="M174 18V41 M160 41H188 M160 49H188 M174 49V79H279" stroke={fast ? blue : grey} />
      <circle cx="174" cy="79" r="3.5" fill={blue} />
      <path d="M114 21h9l3 -14 3 14h9l3 -14 3 14h30" stroke={fast ? blue : grey} strokeWidth="1.8" />
      {fast ? <path d="M170 29L174 34 178 29" /> : <Arrow x={53} y={79} />}
      <Arrow x={272} y={79} />
      <Word x={67} y={22} color={fast ? blue : grey}>
        {t('脉冲源', 'Source')}
      </Word>
      <Word x={92} y={57}>
        {t('去耦 L', 'Decouple L')}
      </Word>
      <Word x={242} y={49}>
        {t('耦合 C', 'Couple C')}
      </Word>
      <Word x={27} y={103}>
        {t('供电', 'Supply')}
      </Word>
      <Word x={265} y={103}>
        {t('受试端', 'EUT')}
      </Word>
    </Sketch>
  );
}

function Plates({ t, wide = false }: { t: Copy; wide?: boolean }) {
  const y = wide ? 26 : 48;
  return (
    <Sketch
      title={t('设备底部与参考面形成分布电容', 'Stray capacitance between the unit and its reference plane')}
    >
      <rect x="27" y="20" width="44" height="30" rx="5" fill="#e3eef6" stroke={grey} />
      <path d={'M71 36H111V' + (y - 8) + 'H184'} />
      <Arrow x={102} y={36} />
      <path d={`M134 ${y} H234`} stroke={blue} strokeWidth="4" />
      <path d={`M183 ${y - 8} V${y}`} />
      <path d="M24 86H280" strokeWidth="5" stroke={grey} />
      <path d="M185 86H49V50" stroke={amber} strokeDasharray="4 4" />
      <Arrow x={91} y={86} back />
      {Array.from({ length: 6 }, (_, i) => (
        <path
          key={i}
          d={`M${145 + i * 15} ${y + 5}V80`}
          stroke={amber}
          strokeDasharray="2 4"
          strokeWidth="1.6"
        />
      ))}
      <path d={`M250 ${y}h8m-4 0V84m-4 0h8`} stroke={grey} strokeWidth="1.2" />
      <Word x={270} y={(y + 86) / 2 + 4}>
        d
      </Word>
      <Word x={49} y={39}>
        {t('源', 'Src')}
      </Word>
      <Word x={211} y={y - 8}>
        EUT
      </Word>
      <Word x={150} y={105} color={amber}>
        {t('参考平面 GRP', 'Reference plane · GRP')}
      </Word>
    </Sketch>
  );
}

function Pair({ t, unequal = false }: { t: Copy; unequal?: boolean }) {
  return (
    <Sketch title={t('两路对地电压变化与差值', 'Two voltage changes and their difference')} h={116}>
      {[0, 1, 2].map((i) => {
        const h = i === 0 ? 23 : i === 1 ? (unequal ? 16.1 : 23) : unequal ? 6.9 : 0;
        return (
          <g key={i} transform={`translate(0 ${32 + i * 37})`}>
            <Word x={6} y={-2} align="start" color={i === 2 ? amber : ink}>
              {['ΔV₁', 'ΔV₂', t('差值', 'Diff.')][i]}
            </Word>
            <path d="M58 0H296" stroke="#c5d5e4" strokeDasharray="2 4" strokeWidth="1.25" />
            <path d={`M58 0H105L108 -${h}Q127 0 182 0H296`} stroke={i === 2 ? amber : blue} />
          </g>
        );
      })}
      <path d="M108 3V108" stroke={grey} strokeDasharray="2 4" strokeWidth="1" />
    </Sketch>
  );
}

export function StoryDrawing({ id, t }: { id: Part; t: Copy }) {
  if (id === 'ci-cdn') return <Network t={t} />;
  if (id === 'ci-eut') return <Pair t={t} />;
  if (id === 'ci-grp') return <Plates t={t} />;
  if (id === 'ci-clamp')
    return (
      <Sketch title={t('金属夹板与导体由绝缘层隔开', 'The plate and conductor are separated by insulation')}>
        <rect x="12" y="51" width="280" height="28" rx="13" fill="#e2ebf5" stroke="#b4c8db" strokeWidth="1.2" />
        <path d="M12 65H292" strokeWidth="4" />
        <Arrow x={275} y={65} />
        <path d="M65 33H229" stroke="#b47738" strokeWidth="8" />
        <Pulses x={17} y={33} height={21} count={4} step={10} />
        <path d="M12 33H62" strokeWidth="1.4" />
        {Array.from({ length: 8 }, (_, i) => (
          <path key={i} d={`M${76 + i * 20} 40V60`} stroke="#b47738" strokeDasharray="2 4" strokeWidth="1.6" />
        ))}
        <Word x={149} y={21}>
          {t('金属夹板', 'Metal plate')}
        </Word>
        <Word x={80} y={101}>
          {t('绝缘层', 'Insulation')}
        </Word>
        <Word x={224} y={101} color={blue}>
          {t('信号线芯', 'Conductor')}
        </Word>
        <path d="M80 86V74M224 86V67" stroke={grey} strokeWidth="1.3" />
      </Sketch>
    );
  return (
    <Sketch
      title={t(
        '一个尖峰为一个脉冲，多个脉冲组成一群，群与群之间有间歇',
        'Individual pulses, groups and the gap between groups',
      )}
      h={103}
    >
      <path d="M8 72H295" stroke="#9dafc2" strokeWidth={1.4} />
      {[24, 187].map((x) => (
        <g key={x}>
          <rect x={x - 8} y="26" width="100" height="46" stroke="none" fill="#e1effa" rx="5" />
          <Pulses x={x} y={72} step={11} count={8} height={39} />
        </g>
      ))}
      <path d="M25 21v-5h82v5M188 21v-5h82v5" stroke={grey} strokeWidth={1.3} />
      <path d="M121 54H173M125 51l-4 3 4 3M169 51l4 3-4 3" stroke={grey} strokeWidth={1.3} />
      <Word x={66} y={94} color={blue}>
        {t('一群脉冲', 'One burst')}
      </Word>
      <Word x={147} y={44}>
        {t('间歇', 'Gap')}
      </Word>
      <Word x={229} y={94} color={blue}>
        {t('下一群', 'Next burst')}
      </Word>
    </Sketch>
  );
}

export function Timing({ t }: { t: Copy }) {
  // Nominal crossings drawn explicitly. This is not a sampled/calibrated generator output.
  return (
    <Sketch
      h={127}
      title={t(
        '前沿从 10% 到 90% 用时 5 ns，半峰宽 50 ns',
        '5 ns rise from 10% to 90%, 50 ns between half-peak crossings',
      )}
    >
      {[10, 50, 90].map((k) => (
        <g key={k}>
          <path d={`M40 ${103 - k * 0.8}H295`} stroke="#c2d3e0" strokeDasharray="3 4" strokeWidth={1} />
          <Word x={34} y={107 - k * 0.8} align="end">
            {k}%
          </Word>
        </g>
      ))}
      <path d="M40 103H295" stroke={grey} strokeWidth="1.1" />
      <path d="M40 103H45 Q48 102 49 95 L58 63 67 31 Q70 23 77 23 C124 23 171 48 238 63 Q268 70 295 74" />
      <path d="M49 95V13H67V31 M67 13H89" stroke={blue} strokeWidth="1.35" />
      <path d="M58 63V90H238V63" stroke={amber} strokeWidth="1.5" />
      <Word x={96} y={17} color={blue} align="start">
        {t('上升时间 5 ns', 'Rise time 5 ns')}
      </Word>
      <Word x={148} y={84} color={amber}>
        {t('半峰宽 50 ns', 'Width 50 ns')}
      </Word>
      <Word x={289} y={121} align="end">
        {t('时间 →', 'Time →')}
      </Word>
      {[
        [49, 95],
        [67, 31],
        [58, 63],
        [238, 63],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r={3} stroke="white" strokeWidth={1} fill={y === 63 ? amber : blue} />
      ))}
    </Sketch>
  );
}

function Edge({ t, quick }: { t: Copy; quick: boolean }) {
  const edge = quick ? 68 : 136;
  return (
    <Sketch
      h={134}
      title={t(
        '相同电压变化下，时间减半，理想电容的电流变为两倍',
        'For a fixed voltage step, half the rise time doubles capacitive current',
      )}
    >
      <path d="M64 51H290M64 112H290" strokeWidth="1" stroke={grey} />
      <path d="M84 11H290M84 8V114M220 8V114" stroke="#aebfd4" strokeDasharray="3 4" strokeWidth="1.15" />
      {quick && (
        <path d="M84 51L220 11H290 M84 112V92H220V112" stroke={grey} strokeWidth="1.5" strokeDasharray="3 4" />
      )}
      <path d={`M64 51H84l${edge} -40H290`} />
      <path d={`M64 112H84v-${quick ? 40 : 20}h${edge}V112H290`} fill="#feead8" stroke={amber} />
      <Word x={32} y={38} color={blue}>
        {t('电压', 'V')}
      </Word>
      <Word x={32} y={100} color={amber}>
        {t('电流', 'I')}
      </Word>
      <Word x={237} y={40} color={blue}>
        ΔV
      </Word>
      <Word x={241} y={84} color={amber}>
        {quick ? '2 × I' : '1 × I'}
      </Word>
      <Word x={152} y={130}>
        {t('阴影面积 = 转移电荷', 'Shaded area = charge')}
      </Word>
    </Sketch>
  );
}

export function Experiment({ id, t }: { id: Part; t: Copy }) {
  const [alt, change] = useState(false);
  const [labels, diagram, result]: [string[], ReactNode, string] = (() => {
    switch (id) {
      case 'ci-generator':
        return [
          ['5 kHz', '100 kHz'],
          <Sketch
            key={id}
            title={t('相同时间窗口内的脉冲重复间隔', 'Pulse spacing in the same time window')}
            h={97}
          >
            <path d="M14 64H290" strokeWidth="1.3" stroke={grey} />
            <Pulses x={18} y={64} step={alt ? 13.25 : 265} height={37} count={alt ? 21 : 2} />
            <Word x={14} y={84} align="start">
              0
            </Word>
            <Word x={290} y={84} align="end">
              200 μs
            </Word>
            <Word x={152} y={17}>
              {alt ? 'T = 10 μs' : 'T = 200 μs'}
            </Word>
          </Sketch>,
          alt
            ? t(
                'T = 1/f = 10 μs。相同时间内有 20 个间隔，单脉冲宽度不变。图中脉宽已放大。',
                'T = 1/f = 10 μs. 20 intervals fit. Pulse width is unchanged and shown enlarged.',
              )
            : t(
                'T = 1/f = 200 μs。图中首尾两峰相隔一个周期，脉宽已放大以便看清。',
                'T = 1/f = 200 μs. The two peaks are one period apart. Pulse widths are exaggerated.',
              ),
        ];
      case 'ci-cdn':
        return [
          [t('工频供电', 'Mains'), t('快速瞬变', 'Fast edge')],
          <Network key={id} t={t} fast={alt} />,
          alt
            ? t(
                '高频分量更容易经耦合电容进入受试端。供电侧的电感对高频呈现较大阻抗。',
                'Fast components couple to the EUT through the capacitor. The inductor opposes their spread towards the supply.',
              )
            : t(
                '工频电流可经串联电感供给设备。此时耦合电容的容抗相对较高。',
                'Supply current passes through the inductor. The coupling capacitor has relatively high reactance at mains frequency.',
              ),
        ];
      case 'ci-clamp':
        return [
          [t('原边沿', 'Original edge'), t('时间减半', 'Half the time')],
          <Edge key={id} t={t} quick={alt} />,
          alt
            ? t(
                '斜率变为 2 倍，电流也变为 2 倍。持续时间减半，橙色面积保持不变。',
                'Twice the slope gives twice the current for half the time. The shaded area stays constant.',
              )
            : t(
                '固定电容和电压变化量，用直线上升沿来比较。橙色面积代表转移的电荷。',
                'Hold C and the voltage step fixed. For a linear ramp, the orange area represents charge transferred.',
              ),
        ];
      case 'ci-eut':
        return [
          [t('两路相同', 'Balanced'), t('两路有差异', 'Unequal')],
          <Pair key={id} t={t} unequal={alt} />,
          alt
            ? t(
                '示例中两路分别变化 1 V 和 0.7 V，相减后留下 0.3 V 的差模干扰。',
                'Example shifts of 1 V and 0.7 V leave a differential disturbance of 0.3 V.',
              )
            : t(
                '示例中两路都变化 1 V，相减后为 0 V。橙色差值线仍然平直。',
                'Both example shifts are 1 V. The difference is 0 V, so the orange trace stays flat.',
              ),
        ];
      case 'ci-grp':
        return [
          [t('间距 d', 'Gap d'), t('间距 2d', 'Gap 2d')],
          <Plates key={id} t={t} wide={alt} />,
          alt
            ? t(
                '两板间距加倍，理想电容减半。同样的电压变化率下，这一支路的电流减半。',
                'Doubling the spacing halves ideal capacitance and branch current at the same voltage slope.',
              )
            : t(
                '把当前电容记作 C₀。保持面积、介质和电压变化率不变，只比较间距。',
                'Call the initial capacitance C₀. Hold area, dielectric and voltage slope fixed and vary spacing only.',
              ),
        ];
    }
  })();
  return (
    <figure className="eft-experiment">
      <div className="eft-control" role="group" aria-label={t('比较简化模型', 'Compare the model')}>
        {labels.map((s, i) => (
          <button type="button" key={i} aria-pressed={alt === Boolean(i)} onClick={() => change(Boolean(i))}>
            {s}
          </button>
        ))}
      </div>
      {diagram}
      <figcaption aria-live="polite">{result}</figcaption>
      <small>{t('教学示意 · 不改变试验布置或输出', 'Illustration only · No change to test settings')}</small>
    </figure>
  );
}
