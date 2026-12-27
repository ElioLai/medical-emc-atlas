import { ChevronDown, ArrowRight, ExternalLink } from 'lucide-react';
import { STANDARD_MAP, TEST_ITEMS } from '../../data/registry';
import { useLocale } from '../../i18n/locale';
import { type Mode, type PartId, tests, pick } from './model';
import { topics } from './topics';
import { insights } from './insights';
import { reveal } from '../eft/readerTools';
import { LanGuide } from '../lan/LanGuide';

const catalogs: Record<string, string> = {
  'GB/T 17626.3-2023': 'https://std.samr.gov.cn/gb/search/gbDetailedCNF?id=0DF2F72AE296403DE06397BE0A0A87C4',
  'GB/T 17626.5-2019': 'https://std.samr.gov.cn/gb/search/gbDetailedCNF?id=8AA1F5D36ED3A8DBE05397BE0A0AB19B',
  'GB/T 17626.11-2023': 'https://std.samr.gov.cn/gb/search/gbDetailedCNF?id=FC816D04FEAD62EBE05397BE0A0AD5FA',
  'GB 4824-2013': 'https://std.samr.gov.cn/gb/search/gbDetailedCNF?id=71F772D7EFE3D3A7E05397BE0A0AB82A',
  'GB 4824-2025': 'https://std.samr.gov.cn/gb/search/gbDetailed?id=301E0388CB72788DE06397BE0A0AE1B4',
  'GB 17625.1-2012': 'https://std.samr.gov.cn/gb/search/gbDetailed?id=71F772D7E676D3A7E05397BE0A0AB82A',
  'GB/T 17625.2-2007': 'https://std.samr.gov.cn/gb/search/gbDetailedCNF?id=71F772D7829FD3A7E05397BE0A0AB82A',
  'GB/T 17626.2-2018': 'https://std.samr.gov.cn/gb/search/gbDetailedCNF?id=71F772D82E42D3A7E05397BE0A0AB82A',
  'GB/T 17626.3-2016': 'https://std.samr.gov.cn/gb/search/gbDetailed?id=71F772D8172AD3A7E05397BE0A0AB82A',
  'GB/T 17626.5-2008': 'https://std.samr.gov.cn/gb/search/gbDetailedCNF?id=71F772D76C5DD3A7E05397BE0A0AB82A',
  'GB/T 17626.6-2017': 'https://std.samr.gov.cn/gb/search/gbDetailedCNF?id=71F772D82356D3A7E05397BE0A0AB82A',
  'GB/T 17626.8-2006': 'https://std.samr.gov.cn/gb/search/gbDetailed?id=71F772D7C74FD3A7E05397BE0A0AB82A',
  'GB/T 17626.11-2008': 'https://std.samr.gov.cn/gb/search/gbDetailed?id=71F772D76BCCD3A7E05397BE0A0AB82A',
  'GB 17625.1-2022': 'https://std.samr.gov.cn/gb/search/gbDetailed?id=IsH%2BH5fhUCs%3D&mode=p',
  'IEC 61000-4-39:2017': 'https://webstore.iec.ch/en/publication/30202',
  'YY 9706.102-2021': 'https://std.samr.gov.cn/hb/search/stdHBDetailed?id=BFEAFC933D025285E05397BE0A0A7BFB',
  'IEC 60601-1-2:2014+AMD1:2020': 'https://webstore.iec.ch/en/publication/67554',
};
const newer: Record<string, string> = {
  'GB 4824-2013': 'GB 4824-2025',
  'GB 17625.1-2012': 'GB 17625.1-2022',
  'GB/T 17626.3-2016': 'GB/T 17626.3-2023',
  'GB/T 17626.5-2008': 'GB/T 17626.5-2019',
  'GB/T 17626.11-2008': 'GB/T 17626.11-2023',
};
const format = (s: string) => (s.startsWith('GB') || s.startsWith('YY') ? s.replace('-', '—') : s);
export function Basis({ mode, part, openRule }: { mode: Mode; part: PartId; openRule: () => void }) {
  const { tr, english } = useLocale(),
    t = pick(english);
  if (mode === 'ce-lan') {
    return <LanGuide partNote={t(insights[mode][part]!.boundary)} openRule={openRule} />;
  }
  const item = TEST_ITEMS.find((i) => i.id === tests[mode])!;
  const topic = topics[mode];
  const code = STANDARD_MAP.get(item.baseStandardId)!.code.replace('—', '-');
  const noYY = mode === 'prox' || mode === 'prox-mag';
  const edition = newer[code];
  const links = [
    ...new Set(
      [code, edition, 'YY 9706.102-2021', 'IEC 60601-1-2:2014+AMD1:2020'].filter((c) => c && catalogs[c]),
    ),
  ];
  return (
    <>
      <h3>{t(['这个试验适用哪些要求？', 'Which requirements apply?'])}</h3>
      <p>{t(topic.rule)}</p>
      <div className="eft-sample">
        <b>{t(['对照当前组件', 'For this part'])}</b>
        <p>{t(insights[mode][part]!.boundary)}</p>
        <small>
          {t(['项目引用版本', 'Edition in the project'])} · {format(code)}
        </small>
      </div>
      <h4>{t(['哪些情况要分开看？', 'What needs a separate check?'])}</h4>
      <p>{t(topic.limit)}</p>
      {edition && (
        <p className="study-version">
          {t([
            '项目保留原引用版本。国家标准目录另有 ',
            'The registry keeps its original reference. The national catalogue also lists ',
          ])}
          <b>{format(edition)}</b>
          {t([
            '。按适用文件、注日期引用和过渡安排确定版本，不能直接替换试验要求。',
            '. Check dated references and transition provisions before selecting the applicable edition.',
          ])}
        </p>
      )}
      <section className="eft-med">
        <h4>{t(['医疗设备的查表入口', 'Medical device references'])}</h4>
        <div className="eft-ref">
          <b>YY 9706.102—2021</b>
          <span>
            {noYY
              ? t(['本项目无直接对应条款', 'No direct counterpart in the project'])
              : tr(item.yy9706.clause)}
          </span>
        </div>
        {!noYY && <p>{tr(item.yy9706.generalLevel)}</p>}
        <small className="study-source">
          {tr(item.yy9706.sourceRef)} · {t(['原有核对记录', 'Existing review record'])}
        </small>
        <div className="eft-ref" data-draft="true">
          <b>IEC 60601-1-2 Ed 4.1</b>
          <span>
            {tr(item.iecEd41.clause)} · {t(['示例报告，待核原版', 'Example report, original pending'])}
          </span>
        </div>
        <p>
          {t([
            '此处仅给出项目中的检索线索。适用范围、表格和脚注请对照正式版本。',
            'This is a locator from the existing project. Confirm scope, tables and footnotes in the original.',
          ])}
        </p>
        <small className="study-source">
          {mode === 'prox-mag'
            ? t([
                '项目所引资料第 1 页，示例报告第 14、62 页',
                'Supporting note p. 1, example report pp. 14, 62',
              ])
            : tr(item.iecEd41.sourceRef).replace(
                /16_Example_Report_IEC60601-1-2_Ed4.1/g,
                t(['示例报告', 'Example report']),
              )}
        </small>
        <button type="button" className="eft-text" onClick={openRule}>
          {t(['查要求与例外', 'Requirements and exceptions'])} <ArrowRight size={16} />
        </button>
      </section>
      <details
        className="eft-more"
        onToggle={(e) => {
          const el = e.currentTarget;
          if (el.open) reveal(el, el.querySelector('p')!);
        }}
      >
        <summary>
          {t(['依据范围与版本入口', 'Evidence and editions'])}
          <ChevronDown size={17} />
        </summary>
        <p>
          {t([
            '解说结合项目已有条目和教学模型编写。本轮未重新核对医疗标准原件。以下为官方版本目录，点击后联网打开。',
            'Based on existing entries and teaching models. Medical standard originals have not been rechecked. Official catalogue links open online.',
          ])}
        </p>
        {links.map((c) => (
          <a key={c} href={catalogs[c]} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">
            {format(c)}
            <ExternalLink size={14} />
          </a>
        ))}
      </details>
    </>
  );
}
