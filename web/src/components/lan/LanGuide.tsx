import { useState } from 'react';
import { ArrowRight, Clock, ExternalLink } from 'lucide-react';
import { lanDate, lanLimits, lanSources, type LanClass } from '../../data/ceLan';
import { useLocale } from '../../i18n/locale';
import { pick } from '../study/model';
import { topics } from '../study/topics';
import { LanWiring } from './LanWiring';
import './lan.css';

const lo = 0.15, bend = 0.5, hi = 30;
const ratio = (f: number) => Math.log(f / lo) / Math.log(hi / lo);
const x = (f: number) => 30 + 262 * ratio(f);
const y = (db: number) => 12 + (100 - db) * 2.2;
const marks = [0.15, 0.5, 1, 5, 30];

function Limits() {
  const { english } = useLocale();
  const t = pick(english);
  const [cls, setClass] = useState<LanClass>('B');
  const [input, setInput] = useState('0.5');
  const value = input.trim().normalize('NFKC').replace(',', '.');
  const f = /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(value) ? Number(value) : NaN;
  const level = lanLimits(cls, f);
  const low = lanLimits(cls, lo)!;
  const flat = lanLimits(cls, bend)!;
  const at = (v?: number) => v === undefined ? '—' : v.toFixed(1);
  const frequencyLabel = t(['查询频率（MHz）', 'Frequency (MHz)']);
  return (
    <section className="lan-chart" aria-label={t(['网口限值查询', 'Wired network limits'])}>
      <header>
        <b>{t(['表 7 · 网口限值', 'Table 7 · LAN limits'])}</b>
        <div className="lan-chips" role="group" aria-label={t(['选择设备类别', 'Equipment class'])}>
          {(['A', 'B'] as const).map(c => (
            <button key={c} type="button" aria-pressed={c === cls} onClick={()=>setClass(c)}>
              {english ? 'Class ' + c : c + ' 类'}
            </button>
          ))}
        </div>
      </header>
      <div className="lan-lookup">
        <div className="lan-trace">
          <div className="lan-chart-top">
            <span>{t(['共模电压', 'CM voltage'])} · dBµV</span>
            <b>QP</b><b>AV</b>
          </div>
          <svg viewBox="0 0 312 136" role="img" aria-label={t([
            '电压限值随对数频率下降，到 0.5 MHz 后不变',
            'Voltage limits decline with log frequency and level off at 0.5 MHz',
          ])}>
            {[60,70,80,90,100].map(v=><g key={v}>
              <path d={`M30 ${y(v)}H292`} stroke="#d7e3eb" />
              <text x="24" textAnchor="end" y={y(v)+4}>{v}</text>
            </g>)}
            {marks.map(m=><g key={m}>
              <path d={`M${x(m)} 12V100`} stroke="#d7e3eb" strokeDasharray="3 3" />
              <text x={x(m)} textAnchor="middle" y="116">{m}</text>
            </g>)}
            <text x="161" y="132" textAnchor="middle">MHz</text>
            {(['vQP','vAV'] as const).map(k=><g key={k}>
              <path d={`M30 ${y(low[k])} L${x(bend)} ${y(flat[k])} H292`} fill="none"
                stroke={k==='vQP'?'#0068ad':'#a2490b'} strokeWidth="2.5" strokeDasharray={k==='vQP'?undefined:'6 3'} />
            </g>)}
            {level && <g>
              <path d={`M${x(f)} 8V102`} stroke="#364d62" strokeWidth="1.25" />
              <circle cx={x(f)} cy={y(level.vQP)} r="4" fill="#0068ad" stroke="white"/>
              <circle cx={x(f)} cy={y(level.vAV)} r="4" fill="#a2490b" stroke="white"/>
            </g>}
          </svg>
        </div>
        <div className="lan-frequency">
          <input type="range" min={0} max={1000} step={1} aria-label={t(['对数频率游标', 'Log frequency cursor'])}
            value={level ? Math.round(1000 * ratio(f)) : 0} aria-valuetext={level ? f+' MHz' : '—'}
            onChange={event=>setInput(String(Number((lo * (hi / lo) ** (Number(event.target.value) / 1000)).toPrecision(4))))} />
          <label><input aria-label={frequencyLabel} inputMode="decimal" aria-invalid={!level} maxLength={12}
            value={input} onChange={e=>setInput(e.target.value)}/> MHz</label>
        </div>
        <div className="lan-presets" role="group" aria-label={t(['常用频点', 'Frequency presets'])}>
          {marks.map(m=><button key={m} type="button" aria-pressed={m === f}
            onClick={()=>setInput(String(m))}>{m}</button>)}
        </div>
        {!level && <p className="lan-invalid" role="alert">{t(['请输入 0.15 至 30 MHz 范围内的频率。','Enter a frequency from 0.15 to 30 MHz.'])}</p>}
        <table aria-live="polite" aria-atomic="true">
          <caption className="visually-hidden">{cls} · {level ? f+' MHz' : '—'}</caption>
          <thead><tr>
            <th scope="col">{level ? f+' MHz' : t(['测量量', 'Quantity'])}</th>
            <th scope="col">QP</th><th scope="col">AV</th>
          </tr></thead>
          <tbody>
            <tr><th scope="row">{t(['电压', 'Voltage'])} · dBµV</th><td>{at(level?.vQP)}</td><td>{at(level?.vAV)}</td></tr>
            <tr><th scope="row">{t(['电流', 'Current'])} · dBµA</th><td>{at(level?.iQP)}</td><td>{at(level?.iAV)}</td></tr>
          </tbody>
        </table>
      </div>
      <small>{t([
        '0.15–0.5 MHz 随频率的对数线性下降 10 dB，之后恒定至 30 MHz。显示值保留一位小数。图中只画电压，AAN 电压法查电压行。',
        'Limits drop 10 dB linearly with log frequency from 0.15 to 0.5 MHz, then stay flat to 30 MHz. Values are rounded to one decimal. The graph and AAN voltage method use the voltage row.',
      ])}</small>
    </section>
  );
}

export function LanNotice() {
  const t = pick(useLocale().english);
  return <span className="lan-notice">
    <span className="badge badge-draft"><Clock size={12}/>{t(['待核原版', 'Original pending'])}</span>
    <span>GB 4824—2025 · CISPR 11:2024</span>
    <small>{t([
      '国标于 2026-03-01 实施。CISPR 11:2024（表 7 及相关条款）已对照 IEC CMV 原版核实，GB 4824—2025 国标中文原版与 CISPR 32:2015+AMD1:2019 原版待核。注册检测需确认产品适用标准及过渡安排。',
      'GB effective 2026-03-01. CISPR 11:2024 (Table 7 and cited clauses) verified against the IEC CMV original. The official Chinese GB 4824—2025 and CISPR 32:2015+AMD1:2019 originals remain pending. Confirm product requirements and transitions for submissions.',
    ])}</small>
  </span>;
}

export function LanGuide({ partNote, openRule }: {partNote?: string; openRule?: () => void}) {
  const t = pick(useLocale().english);
  const topic = topics['ce-lan'];
  return <div className="lan-guide">
    <LanNotice />
    {partNote && <p className="lan-note">{partNote}</p>}
    <p>{t(topic.rule)}</p>
    <Limits />
    <p className="lan-note">{t([
      '按第 5 章核对设备标识和随附文件。1 组、2 组按射频能量的用途区分，A 类、B 类与预期使用环境有关。查表前请选择设备声明的类别，页面初值仅作演示。',
      'Check the label and accompanying documents under Clause 5. Group 1 or 2 depends on RF use. Class A or B relates to the intended environment. Select the declared class before comparing results. The initial setting is illustrative.',
    ])}</p>
    {openRule && <button type="button" className="eft-text" onClick={openRule}>
      {t(['查看网口规则与例外', 'Open LAN rules and exceptions'])}<ArrowRight size={16}/>
    </button>}
    <section>
      <h3>{t(['哪些信号口需要评估？', 'Which ports need review?'])}</h3>
      <p>{t([
        '按 3.1.34 看用途。预期直连局域网、与分散系统通信的铜缆以太网口是典型对象，包括按通信规范同时供电的 PoE 口。电池供电设备也要单独评估联网功能。',
        'Apply 3.1.34 by intended use. Copper Ethernet connecting dispersed systems via a LAN is a typical case, including PoE where power is part of the specification. Assess LAN use separately even on battery equipment.',
      ])}</p>
      <p>{t([
        '即使外形是 RJ45，按规定仅作系统组件互连的端口也应按实际功能分类，例如专用 RS-485 或 USB。结合 CISPR 32 表 A.11、A.12 核对预期连接超过 3 m 线缆的条件。现场换成短跳线不能据此免测。',
        'Classify even an RJ45 by function. Ports used as specified only between system components, such as dedicated RS-485 or USB, are generally outside this definition. Check the intended cable length criterion (> 3 m) in CISPR 32 Tables A.11 and A.12. A short patch lead alone gives no exemption.',
      ])}</p>
    </section>
    <section>
      <h3>{t(['怎样接线、运行和读数？', 'How to connect, exercise and read'])}</h3>
      <LanWiring />
      <ol>
        <li>{t([
          '本例用四对非屏蔽双绞线。EUT 网口接 AAN 的 EUT 端，辅助设备接 AE 端，RF 测量口经同轴线接 EMI 接收机。网络与参考地平面搭接。交流电源的 AMN 另行布置。',
          'For this four-pair UTP example, connect EUT and link partner to the EUT and AE sides of the AAN. Route the RF output to the EMI receiver by coax. Bond the AAN to the reference plane. Arrange any mains AMN separately.',
        ])}</li>
        <li>{t([
          '按 7.5.2 和 CISPR 32 附录 B、D 布置并运行。按说明书匹配线缆类别、线对数、屏蔽形式和 AAN 的纵向转换损耗 LCL，记录对端、协商速率和代表性业务。确认没有掉线或意外降速。',
          'Use 7.5.2 and CISPR 32 Annexes B and D. Match cable category, pairs, screening and AAN longitudinal conversion loss (LCL). Record the partner, negotiated speed and representative traffic. Check for link loss or unexpected fallback.',
        ])}</li>
        <li>{t([
          '按 C.4.1.6.2 做 AAN 电压测量。将各频点的分压系数和通路损耗计入一次，比较修正后的 dBµV 值。表 7 以 150 Ω 共模阻抗为基准，具体用电压、电流还是两者由程序决定。',
          'Under C.4.1.6.2, apply the AAN voltage division factor and path losses once at each frequency and compare corrected dBµV. Table 7 uses a 150 Ω common-mode reference. The procedure determines voltage, current or both.',
        ])}</li>
        <li>{t([
          '按 6.2.1.1 或 6.3.1.1，分别用准峰值 QP 和平均值 AV 对照各自限值。也可用 QP 检波结果满足更低的 AV 限值。峰值预扫只用来找可疑频点。',
          'Under 6.2.1.1 or 6.3.1.1, compare quasi-peak (QP) and average (AV) results with their respective limits. Alternatively, a QP result may meet the lower AV limit. A peak prescan locates frequencies for investigation.',
        ])}</li>
      </ol>
    </section>
    <section>
      <h3>{t(['换线缆时怎么选方法？', 'What changes with the cable?'])}</h3>
      <p>{t([
        '依 CISPR 32:2015/AMD1:2019 表 C.1 选程序。常见 1–4 对非屏蔽平衡线用适配的 AAN 测电压。超过 4 对或接入 AAN 后不能正常工作的非屏蔽平衡口，查 C.4.1.6.4 的非侵入法，评估电流和经规定修正的电压。',
        'Select the procedure from Table C.1 of CISPR 32:2015/AMD1:2019. For 1–4 unscreened balanced pairs the usual route is AAN voltage. For more than 4 pairs or a port unable to operate through an AAN, see C.4.1.6.4 for non-invasive current and corrected voltage measurements.',
      ])}</p>
      <p>{t([
        '屏蔽或同轴电缆另查 C.4.1.6.2 或 C.4.1.6.3 的适用条件，特定传输技术还需看表后说明。表 7 对 CISPR 32 的引用排除了测量不确定度，另按适用标准处理。',
        'For screened or coaxial cables check C.4.1.6.2 or C.4.1.6.3 and any technology-specific provisions following the table. Table 7 excludes measurement uncertainty from its use of CISPR 32. Handle uncertainty under the applicable standard.',
      ])}</p>
    </section>
    <div className="lan-links">
      <small>{t(['版本与出处 · 联网查看', 'Edition catalogues · online'])} · {lanDate}</small>
      {Object.entries(lanSources).map(([key,url])=><a key={key} href={url} rel="noopener noreferrer" target="_blank" referrerPolicy="no-referrer">
        {key}<ExternalLink size={13} aria-hidden="true"/>
      </a>)}
    </div>
  </div>;
}
