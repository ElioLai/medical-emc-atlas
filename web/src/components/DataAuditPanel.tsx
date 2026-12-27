import { useLocale } from '../i18n/locale';
import { DATA_UPDATED_AT, LAB_SCENES, STANDARDS, TEST_ITEMS } from '../data/registry';
import { LanNotice } from './lan/LanGuide';
import { lanDate } from '../data/ceLan';

export function DataAuditPanel() {
  const { tr, english } = useLocale();
  const verifiedRules = TEST_ITEMS.reduce(
    (acc, t) =>
      acc +
      (t.yy9706.reviewStatus === 'verified' ? 1 : 0) +
      (t.iecEd41.reviewStatus === 'verified' ? 1 : 0),
    0
  );
  const draftRules = TEST_ITEMS.length * 2 - verifiedRules;
  const verifiedStds = STANDARDS.filter((s) => s.reviewStatus === 'verified').length;

  return (
    <section aria-labelledby="audit-heading">
      <div className="section-header">
        <div>
          <h1 id="audit-heading">{tr("数据核对状态与扩展架构")}</h1>
          <p className="section-desc">
            {tr("遵循「单一数据源（Single Source of Truth）+ 原文页码可溯源 + Private-First（严禁原版 PDF 入库）」设计原则，方便后续低成本增补标准与 3D 实验场景。")}
          </p>
        </div>
      </div>

      <div className="audit-grid">
        <div className="metric-card">
          <div className="metric-label">{tr("纳入现行/配套标准")}</div>
          <div className="metric-value">{STANDARDS.length}</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>
            {tr("已核对原文")} {verifiedStds} {tr("份 · 待补/待核")} {STANDARDS.length - verifiedStds} {tr("份")}
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-label">{tr("结构化规则条目（双轨）")}</div>
          <div className="metric-value">{TEST_ITEMS.length * 2}</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--verified-fg)' }}>
            {tr("已核对")} {verifiedRules} {tr("条（YY 9706.102 全量核验）")}
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-label">{tr("待补 IEC 原版复核条目")}</div>
          <div className="metric-value">{draftRules}</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--draft-fg)' }}>
            {tr("当前依据公开 Ed 4.1 TRF 报告与技术白皮书标注")}
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-label">{tr("已接入 3D 互动实验场景")}</div>
          <div className="metric-value">{LAB_SCENES.length}</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>
            {tr("数据更新日期：")}{DATA_UPDATED_AT}
          </div>
        </div>
      </div>

      <section className="guide-card lan-audit">
        <h2>{english ? 'CE · Wired LAN supplement' : 'CE 有线网络端口补充'} · {lanDate}</h2>
        <LanNotice/>
        <p>{english ? 'The LAN lesson and Table 7 lookup are separate from the reviewed mains records and the counts above.' : '网口教学和表 7 查询单独标注，不沿用电源口的核对结论，不计入上方双轨条目统计。'}</p>
      </section>
      <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))' }}>
        <div className="guide-card">
          <h2>{tr("1. CMDE 扫描版 PDF 去红章与转档流水线")}</h2>
          <p style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)', marginTop: 0 }}>
            {tr("实测 CMDE 公开标准 PDF 为 200–300 DPI 纯扫描件且带大红色圆形防伪印章。仓库内置")}{' '}
            <code className="mono">scripts/clean_watermark.py</code>{tr("，通过 RGB 红通道分离一键抹除红章，再配合 MinerU 或视觉精读转成 Markdown（仅存私有 Google Drive），最后规整化为结构化 JSON：")}
          </p>
          <pre className="code-block">{tr(`# 1. 红通道一键去红章并导出高清页图（PDF 留在私有目录，严禁入库）
python3 scripts/clean_watermark.py YY9706.102-2021.pdf \\
  --pages 8,9,19,22-24,34,40,62 --out ./clean_pages --dpi 200

# 2. 更新 data/*.json 后运行自动校验（拦截缺失条款与 OCR 错别字如 "士6kV"）
node scripts/validate_data.mjs`)}</pre>
        </div>

        <div className="guide-card">
          <h2>{tr("2. 未来升级：3 步扩展新标准或新 3D 场景")}</h2>
          <ul className="bullet-list" style={{ fontSize: '0.86rem' }}>
            <li>
              <strong>{tr("扩展新标准（如 YY 9706.111 / GB/T 18268 IVD）")}</strong>{tr("：在")}{' '}
              <code className="mono">data/standards.json</code> {tr("与")}{' '}
              <code className="mono">data/relations.json</code> {tr("增加条目，前端全景图自动渲染，无需改组件代码。")}
            </li>
            <li>
              <strong>{tr("扩展新 3D 场景（如 CE 传导发射 LISN 或 Surge 浪涌台）")}</strong>{tr("：在")}{' '}
              <code className="mono">data/labs/</code> {tr("新增场景 JSON，在")}{' '}
              <code className="mono">web/src/components/labs/sceneRegistry.ts</code> {tr("注册建模函数，并在")}{' '}
              <code className="mono">test-items.json</code> {tr("绑定")} <code className="mono">labSceneId</code> {tr("即可。")}
            </li>
            <li>
              <strong>{tr("核对状态升级")}</strong>{tr("：当你补传 IEC 60601-1-2 Ed 4.1 原版 PDF 并逐项核对后，只需把对应条目的")}{' '}
              <code className="mono">reviewStatus</code> {tr("从")} <code className="mono">"draft"</code> {tr("改为")}{' '}
              <code className="mono">"verified"</code>{tr("，全站徽章自动同步更新。")}
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
