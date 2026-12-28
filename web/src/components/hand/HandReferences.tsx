import { useRef, useEffect } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { Tool } from './HandControls';
import type { State } from './rules';

const yy = 'https://std.samr.gov.cn/hb/search/stdHBDetailed?id=BFEAFC933D025285E05397BE0A0A7BFB';
const gb = 'https://std.samr.gov.cn/gb/search/gbDetailedCNF?id=301E0388CB72788DE06397BE0A0AE1B4';
const iec = 'https://webstore.iec.ch/en/publication/67554';

export function HandReferences({ s, close }: { s: State; close: () => void }) {
  const { t } = s;
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  const docs = [
    [
      t('EFT · 脉冲群', 'EFT · Bursts'),
      'YY 9706.102—2021 §6.2.4.2 a), c), d)',
      yy,
      t(
        '患者线在其他受试线测试时保持连接，本身不直接试验。端接和操作者握持另有规定。',
        'Keep the patient cable connected when testing other cables. No direct EFT on it. Patient and operator terminations are separate requirements.'
      ),
    ],
    [
      t('CS · 射频传导', 'CS · Conducted RF'),
      'YY 9706.102—2021 §6.2.6.2 a)–d)',
      yy,
      t(
        '患者耦合电缆可逐根或成束。优先电流钳，不适用时使用电磁钳。患者电缆不用 CDN，注入点与患者耦合点之间不加去耦装置。',
        'Test patient cables individually or in bundles. Use a current clamp or an EM clamp if unsuitable. Do not use a CDN on patient cables or insert a decoupler after the clamp before the patient point.'
      ),
    ],
    [
      t('CE · YY 患者端', 'CE · Patient point under YY'),
      'YY 9706.102—2021 §6.1.1.2 a)',
      yy,
      t(
        '患者电缆按互连电缆处理，记录终端。避免患者耦合点有意对地导通或电容耦合。无意分布电容不宜超过 250 pF。',
        'Treat patient cables as interconnecting cables and document termination. Avoid any intentional conductive or capacitive patient-to-earth path. Unintentional capacitance should not exceed 250 pF.'
      ),
    ],
    [
      t('CE · 手持设备', 'CE · Hand-held equipment'),
      'GB 4824—2025 · CISPR 11:2024 §7.3.5',
      gb,
      t(
        '国家标准平台标明等同采用 CISPR 11:2024。手持设备的电源端骚扰电压测量按实际握持区示意。此处以 CISPR 11 的条文对照，GB 原版待复核。',
        'The national catalogue lists identical adoption of CISPR 11:2024. The grip is illustrated for mains terminal voltage measurements using CISPR 11. Check the controlled GB edition before formal use.'
      ),
    ],
    [
      t('IEC · 电源端发射和抗扰度', 'IEC · Mains emissions and immunity'),
      'IEC 60601-1-2:2014+A1:2020 · §4.3.2, §7.1.9–10, §8.2–4, ' + t('表 7 a)', 'Table 7 a)'),
      iec,
      t(
        '电源端发射的附加端接条件与 YY 患者端不同。EFT、传导抗扰度按对象区分端接。图 1 给出 220 pF ±20% 与 510 Ω ±10% 串联。',
        'The additional patient termination for mains emissions differs from YY. For EFT and conducted RF immunity, select the correct point. Figure 1 specifies 220 pF ±20% in series with 510 Ω ±10%.'
      ),
    ],
  ];
  return (
    <dialog
      className="hand-citations"
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      aria-labelledby="source-title"
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="paper">
        <header>
          <h2 id="source-title">{t('接线依据与边界', 'Scope and references')}</h2>
          <Tool action={close} title={t('关闭', 'Close')}>
            <X />
          </Tool>
        </header>
        <article>
          <div className="current-ref">
            <small>{t('YY/IEC/CISPR 11 条款已核（GB 4824—2025 待核） · 非比例', 'YY/IEC/CISPR 11 verified (GB 4824—2025 pending) · Not to scale')}</small>
            <b>
              {s.mode.toUpperCase()} · {s.title}
            </b>
            <span>{s.clause}</span>
            <p>{s.explain}</p>
          </div>
          <h3>{t('读图前提', 'Reading the model')}</h3>
          <p>
            {t(
              'EUT 表示样品主机。紫色斜纹仅标出模拟手的金属箔，点击手掌按钮可恢复金属原色。RC 盒是端接网络。示例假定试验适用，只放大与模拟手有关的支路。CE 仅举电源端骚扰电压测量，手持端按使用中需要握持的设备举例。灰线连接主机与附件，橙色同轴线连接 RF 源与注入钳。蓝色表示患者端，青色表示操作者端，铜色短带接参考地。示意长度、箔尺寸和设备间距均不可用于搭台。',
              'EUT marks the host under test. Purple stripes identify the artificial hand foil. Use the hand button to restore the silver finish. The RC box is the termination network. Only the termination is shown for applicable tests. CE covers mains terminal disturbance voltage on equipment held during use when the grip is selected. Grey connects the host and accessory. The amber coax runs from the RF source to the clamp. Blue identifies the patient branch, teal the operator and copper the reference bond. Ignore lengths, foil size and spacing in this view.'
            )}
          </p>
          <p>
            {t(
              '「两者」假定操作者和患者是不同的人，两个网络独立。单个患者有多个耦合点时，按条款分别处理后汇至公共点接同一 RC。多患者按人分开。操作者始终是患者的特殊情形需另评估。',
              '“Both” assumes a separate operator and patient. For multiple points on one patient, terminate as applicable and route to a common node and one RC. Use a separate network for each patient. A patient who is always the operator needs separate review.'
            )}
          </p>
          <p>
            {t(
              '若患者模拟器已按规定等效实现生理信号、人体电容耦合及射频阻抗，不应机械地重复加接。导电接触默认直连，只有直连使正常运行验证困难时才考虑绝缘例外。',
              'Do not duplicate a termination already provided by a qualifying physiological simulator reproducing capacitive coupling and RF impedance. For a conductive contact consider the insulating exception only when direct connection prevents normal operation from being verified.'
            )}
          </p>
          <h3>{t('条款索引', 'Clause index')}</h3>
          {docs.map(([label, ref, url, desc]) => (
            <section key={label}>
              <a href={url} target="_blank" rel="noreferrer">
                {label}
                <ExternalLink size={15} />
              </a>
              <small>{ref}</small>
              <p>{desc}</p>
            </section>
          ))}
          <p className="muted">
            {t(
              '仅供接线方案审阅。端接条件、专用标准、适用版本及具体接触面积须结合设备文件确认。外链为标准版本信息，打开时需要联网。',
              'For review only. Confirm applicable editions, particular standards, scope and contact area against the device documentation. Links open official catalogue entries and require a connection.'
            )}
          </p>
        </article>
      </div>
    </dialog>
  );
}
