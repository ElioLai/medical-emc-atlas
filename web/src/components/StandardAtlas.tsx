import { useLocale } from '../i18n/locale';
import { useStudyChoice } from '../useStudyChoice';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Layers } from 'lucide-react';
import { LAYERS, RELATIONS, STANDARDS, STANDARD_MAP, TEST_ITEMS } from '../data/registry';
import { LanNotice } from './lan/LanGuide';

interface StandardAtlasProps {
  onOpenTestItem: (testId: string) => void;
}

export function StandardAtlas({ onOpenTestItem }: StandardAtlasProps) {
  const { tr, english } = useLocale();
  const [selectedId, setSelectedId] = useStudyChoice('standard', 'yy9706-102-2021', STANDARDS.map(s => s.id));
  const selectedStd = STANDARD_MAP.get(selectedId) ?? STANDARDS[0];

  const openStandard = (id: string) => {
    setSelectedId(id);
    requestAnimationFrame(() => {
      const detail = document.getElementById('standard-detail');
      if (!detail) return;
      detail.scrollTop = 0;
      if (window.matchMedia('(max-width: 960px)').matches) {
        detail.focus({ preventScroll: true });
        detail.scrollIntoView({ block: 'start' });
      }
    });
  };

  const backToList = () => {
    const node = document.querySelector<HTMLButtonElement>('.std-node[aria-pressed=true]');
    node?.focus({ preventScroll: true });
    node?.scrollIntoView({ block: 'center' });
  };

  const relatedEdges = RELATIONS.filter(
    (r) => r.from === selectedStd.id || r.to === selectedStd.id
  );
  const relatedIds = new Set<string>(
    relatedEdges.flatMap((r) => [r.from, r.to]).filter((id) => id !== selectedStd.id)
  );

  const linkedTests = TEST_ITEMS.filter(
    (t) =>
      t.baseStandardId === selectedStd.id ||
      selectedStd.id === 'yy9706-102-2021' ||
      selectedStd.id === 'iec60601-1-2-ed41'
  );

  return (
    <section aria-labelledby="atlas-heading">
      <div className="section-header">
        <div>
          <h1 id="atlas-heading">{tr("医疗 EMC 跨标准层级全景图")}</h1>
          <p className="section-desc">
            {tr("理清「通用安全总纲 → EMC 并列标准 → 环境补充标准 → 发射/抗扰度基础方法标准」的引用脉络。点击任意标准卡片，自动高亮其上下游关联标准。")}
          </p>
        </div>
      </div>

      <div className="atlas-layout">
        <div className="atlas-layers">
          {LAYERS.map((layer) => {
            const nodes = STANDARDS.filter((s) => s.layer === layer.id);
            return (
              <div key={layer.id} className="layer-band">
                <div className="layer-band-head">
                  <span className="layer-band-title">
                    <Layers
                      size={14}
                      aria-hidden="true"
                      style={{ verticalAlign: '-2px', marginRight: 6, color: 'var(--accent)' }}
                    />
                    {tr(layer.label)}
                  </span>
                  <span className="layer-band-desc">{tr(layer.description)}</span>
                </div>

                <div className="node-grid">
                  {nodes.map((std) => {
                    const isSelected = std.id === selectedStd.id;
                    const isRelated = relatedIds.has(std.id);
                    return (
                      <button
                        key={std.id}
                        type="button"
                        className={`std-node ${isSelected ? 'selected' : ''} ${
                          isRelated ? 'related' : ''
                        }`}
                        aria-pressed={isSelected}
                        onClick={() => openStandard(std.id)}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}>
                          <span className="std-node-code">{std.code}</span>
                          <span
                            className={`badge ${
                              std.reviewStatus === 'verified' ? 'badge-verified' : 'badge-draft'
                            }`}
                            style={{ fontSize: '0.68rem', padding: '0.1rem 0.4rem' }}
                          >
                            {std.region}
                          </span>
                        </div>
                        <span className="std-node-name">{tr(std.shortName)}</span>
                        <span className="std-node-iec">{std.baseIec}</span>
                        {std.id === 'gb4824-2013' && <span className="std-node-iec lan-edition">
                          {english ? '2025 · LAN supplement' : '2025 版 · 网口补充'}
                        </span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Selected Standard Detail Inspector */}
        <aside id="standard-detail" tabIndex={-1} className="lab-inspector" aria-label={tr("标准详情与关联引用")}>
          <button className="icon-btn primary standard-back" type="button" onClick={backToList}>
            <ArrowLeft size={16} aria-hidden="true" />{tr('返回标准列表')}
          </button>
          <div>
            <div className="inspector-head">
              <span className="badge badge-neutral">{tr(selectedStd.statusLabel)}</span>
              <span
                className={`badge ${
                  selectedStd.reviewStatus === 'verified' ? 'badge-verified' : 'badge-draft'
                }`}
              >
                {selectedStd.reviewStatus === 'verified' ? (
                  <>
                    <CheckCircle2 size={12} aria-hidden="true" /> {tr("已核对原文")}
                  </>
                ) : (
                  <>
                    <Clock size={12} aria-hidden="true" /> {tr("待补/待核原版")}
                  </>
                )}
              </span>
            </div>
            <h2 className="inspector-title mono">{selectedStd.code}</h2>
            <p style={{ margin: '0.3rem 0 0', fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
              {tr(selectedStd.title)}
            </p>
          </div>

          {selectedStd.id === 'gb4824-2013' && <button type="button" className="lan-std-link" onClick={()=>onOpenTestItem('ce-lan')}>
            <b>{english ? '2025 edition · Wired LAN →' : '2025 版补充 · 有线网络端口 →'}</b>
            <LanNotice />
          </button>}
          <div className="tier-callout">
            <div>{tr(selectedStd.summary)}</div>
            <div style={{ marginTop: '0.55rem', fontSize: '0.82rem', color: 'var(--accent)' }}>
              <strong>{tr("关键提醒：")}</strong>
              {tr(selectedStd.keyNote)}
            </div>
          </div>

          <div className="dimension-list">
            <div className="dimension-row">
              <strong>{tr("采标 / 对应国际标准")}</strong>
              <p className="mono">{selectedStd.baseIec}</p>
            </div>
            <div className="dimension-row">
              <strong>{tr("发布 / 实施日期")}</strong>
              <p className="mono">
                {tr("发布")} {selectedStd.publishDate} {tr("→ 实施")} {selectedStd.effectiveDate}
              </p>
            </div>
            <div className="dimension-row">
              <strong>{tr("私有 Drive 源文件索引")}</strong>
              <p className="mono" style={{ wordBreak: 'break-all' }}>
                <bdi title={selectedStd.driveRef}>{english && selectedStd.driveRef.endsWith('.pdf')
                  ? selectedStd.driveRef.split('_')[0] + ' · ' + selectedStd.code
                  : tr(selectedStd.driveRef)}</bdi>
              </p>
            </div>
          </div>

          {relatedEdges.length > 0 && (
            <div>
              <div style={{ fontSize: '0.83rem', fontWeight: 700, marginBottom: '0.45rem', color: 'var(--ink-secondary)' }}>
                {tr("跨标准关联关系（")}{relatedEdges.length} {tr("条）")}
              </div>
              <div className="dimension-list">
                {relatedEdges.map((edge, i) => {
                  const otherId = edge.from === selectedStd.id ? edge.to : edge.from;
                  const other = STANDARD_MAP.get(otherId);
                  return (
                    <button
                      key={i}
                      type="button"
                      className="dimension-row"
                      style={{ textAlign: 'left', width: '100%' }}
                      onClick={() => openStandard(otherId)}
                    >
                      <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span className="mono">{other?.code}</span>
                        <ArrowRight size={13} aria-hidden="true" />
                      </strong>
                      <p>{tr(edge.label)}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {linkedTests.length > 0 && selectedStd.layer.startsWith('basic') && (
            <div>
              <div style={{ fontSize: '0.83rem', fontWeight: 700, marginBottom: '0.45rem', color: 'var(--ink-secondary)' }}>
                {tr("直接关联测试项")}
              </div>
              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                {linkedTests.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className="icon-btn primary"
                    onClick={() => onOpenTestItem(t.id)}
                  >
                    {t.code} · {english ? t.nameEn : t.nameZh} →
                  </button>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
