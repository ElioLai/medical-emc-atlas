import { pick, isMode, itemMode, tests } from './study/model';
import { issuesFor,firstIssue } from './study/cases';
import { LanGuide } from './lan/LanGuide';
import { topics } from './study/topics';
import { LanguageButton } from './LanguageButton';
import { useLocale } from '../i18n/locale';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import {
  AlertTriangle,
  Box,
  CheckCircle2,
  Clock,
  FileText,
  GraduationCap,
  Search,
  X,
} from 'lucide-react';
import { STANDARD_MAP, TEST_ITEMS, searchTestItems, prefersLan } from '../data/registry';
import { lanBench } from '../data/ceLan';
import { useStudyChoice } from '../useStudyChoice';

interface RulesMatrixProps {
  previousMode: string|null;
  activeItemId: string | null;
  onSelectItem: (id: string | null) => void;
  onJumpToLab: (labSceneId: string, labModeId?: string, level?:3|4) => void;
}

type CategoryFilter = 'all' | 'emission' | 'immunity' | 'has-3d';
type LearnTab = 'level1' | 'level2' | 'level3' | 'level4';

function navigateTabs(event: KeyboardEvent<HTMLButtonElement>) {
  const tabs = event.currentTarget.parentElement?.querySelectorAll('button');
  if (!tabs) return;
  const index = Array.from(tabs).indexOf(event.currentTarget);
  const next = event.key === 'ArrowRight' ? (index + 1) % tabs.length
    : event.key === 'ArrowLeft' ? (index + tabs.length - 1) % tabs.length
    : event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : null;
  if (next === null) return;
  event.preventDefault();
  tabs[next].focus();
  tabs[next].click();
}

export function RulesMatrix({
  activeItemId,
  onSelectItem,
  onJumpToLab, previousMode,
}: RulesMatrixProps) {
  const { tr, english } = useLocale();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useStudyChoice<CategoryFilter>(
    'filter', 'all', ['all', 'emission', 'immunity', 'has-3d']
  );
  const [port, setPort] = useState<'ce' | 'ce-lan' | null>(null);
  const inferredPort = (query.trim() ? prefersLan(query) : previousMode === 'ce-lan') ? 'ce-lan' : 'ce';
  const showLan = (port ?? inferredPort) === 'ce-lan';
  const lan = activeItemId === 'ce-lan';
  const activeItem = TEST_ITEMS.find(item => item.id === (lan ? 'ce' : activeItemId));
  const [learnTab, setLearnTab] = useStudyChoice<LearnTab>('rule-tier', 'level1', ['level1', 'level2', 'level3','level4']);
  const destination = (item: typeof TEST_ITEMS[number]) => {
    if (item.id === 'ce') return showLan ? 'ce-lan' : 'ce';
    if (isMode(previousMode) && tests[previousMode] === item.id) return previousMode;
    return itemMode(item.id, item.labModeId);
  };
  const target = activeItem?.id === 'ce' ? (lan ? 'ce-lan' : 'ce')
    : activeItem ? destination(activeItem) : undefined;
  const L = pick(english);
  const lessonSummary=(tab:'level3'|'level4')=>{
    if(isMode(target)){
      const topic=topics[target],fault=issuesFor(target)[firstIssue(target)];
      return tab==='level3'? L(topic.question)+' '+L(topic.distinction) : L(fault.question)+' '+L(fault.evidence);
    }
    return tab==='level3'?L(['快速变化的电压可以经分布电容产生瞬态电流。在 EFT 实验室中，分别看电源线 CDN 和信号线耦合夹两种注入方式，再沿参考平面追踪一条可能的回流路径。','A fast voltage edge can drive current through stray capacitance. Follow the power CDN or signal clamp and trace a possible return via the reference plane.']):L(['设备突然重启时，先核对电源和复位记录。进入实验室对照两种线索，再选择待验证的改动及复测方法。','For a sudden restart, compare supply and reset records. Open the lab to compare findings and plan one change and a retest.']);
  };
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const portPicker = (inDialog: boolean) => {
    const selected = inDialog ? lan : showLan;
    return <div role="group" className={inDialog ? 'lan-chips' : 'lan-chips lan-row-select'}
      aria-label={english ? 'CE port' : '传导发射端口'}>
      {(['ce','ce-lan'] as const).map(id=><button type="button" key={id} aria-pressed={selected === (id === 'ce-lan')}
        onClick={()=>{
          setPort(id);
          if (inDialog) onSelectItem(id);
        }}>
        {id === 'ce-lan' ? (english ? 'LAN' : '网口') : (english ? 'Mains' : '电源口')}
      </button>)}
    </div>;
  };

  const items = searchTestItems(query).filter((item) => {
    if (filter === 'emission') return item.category === 'emission';
    if (filter === 'immunity') return item.category === 'immunity';
    if (filter === 'has-3d') return item.labSceneId !== null;
    return true;
  });

  // Native <dialog> showModal() lifecycle + light-dismiss fallback (Modern Web Guidance)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (activeItem) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [activeItem]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
    };
    const onClose = () => {
      dialog.returnValue = '';
      onSelectItem(null);
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);
    dialog.addEventListener('close', onClose);
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
      dialog.removeEventListener('close', onClose);
    };
  }, [onSelectItem]);

  const renderStatusBadge = (status: 'verified' | 'draft') =>
    status === 'verified' ? (
      <span className="badge badge-verified">
        <CheckCircle2 size={11} aria-hidden="true" /> {tr("已核对原文")}
      </span>
    ) : (
      <span className="badge badge-draft">
        <Clock size={11} aria-hidden="true" /> {tr("待核原版")}
      </span>
    );

  return (
    <section aria-labelledby="matrix-heading">
      <div className="section-header">
        <div>
          <h1 id="matrix-heading">{tr("跨标准规则与例外对照矩阵")}</h1>
          <p className="section-desc">
            {tr("聚焦现行")} <strong>YY 9706.102—2021</strong>{tr("（IEC 60601-1-2:2007, MOD）与国际")}{' '}
            <strong>IEC 60601-1-2 Ed 4.1</strong> {tr("核心差异。主表保持清爽，点击任意条目展开「适用条件 + 例外边界 + L1–L3 分层原理 + 条款出处」。")}
          </p>
        </div>
      </div>

      <div className="controls-bar">
        <div className="search-box">
          <Search size={16} aria-hidden="true" />
          <input
            id="matrix-search-input"
            type="search"
            className="search-input"
            value={query}
            onChange={(e) => { setPort(null); setQuery(e.target.value); }}
            placeholder={english ? 'Test or clause · LAN, ESD' : '项目或条款 · 网口、ESD'}
            aria-label={tr("搜索医疗 EMC 测试项目与标准条款")}
          />
        </div>

        <div className="filter-group" role="group" aria-label={tr("按类型筛选测试项")}>
          {(
            [
              ['all', `${tr('全部')} (${searchTestItems('').length})`],
              ['emission', tr('发射 EMI')],
              ['immunity', tr('抗扰度 EMS')],
              ['has-3d', tr('含 3D 实验室')],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={filter === id}
              className={`mode-chip ${filter === id ? 'active' : ''}`}
              onClick={() => setFilter(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="matrix-results">
        <span role="status">{english ? `${items.length} matching test${items.length === 1 ? '' : 's'}` : `共 ${items.length} 项测试`}</span>
        {(query || filter !== 'all') && (
          <button type="button" onClick={() => {
            setQuery('');
            setPort(null);
            setFilter('all');
            document.getElementById('matrix-search-input')?.focus();
          }}>
            <X size={14} aria-hidden="true" />{english ? 'Reset filters' : '清空筛选'}
          </button>
        )}
      </div>
      <div className="table-card">
        <div
          tabIndex={0}
          role="region"
          aria-labelledby="emc-matrix-caption"
          className="table-wrapper"
        >
          <table className="emc-table">
            <caption id="emc-matrix-caption">
              {tr("YY 9706.102—2021 与 IEC 60601-1-2 Ed 4.1 医疗器械 EMC 测试项目对照表")}
            </caption>
            <thead>
              <tr>
                <th scope="col">{tr("测试项目")}</th>
                <th scope="col">{tr("类别")}</th>
                <th scope="col">{tr("YY 9706.102—2021（中国现行）")}</th>
                <th scope="col">{tr("IEC 60601-1-2 Ed 4.1（国际对照）")}</th>
                <th scope="col">{tr("引用基础标准")}</th>
                <th scope="col">{tr("详情与 3D")}</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--ink-muted)' }}>
                    {tr("未匹配到包含“")}{query}{tr("”的条目，试试搜索 ESD、RS、17626.2、表2 或 30 A/m。")}
                  </td>
                </tr>
              ) : (
                items.map((item) => {
                  const baseStd = STANDARD_MAP.get(item.baseStandardId);
                  const net = item.id === 'ce' && showLan;
                  const showDetails = () => {
                    setLearnTab('level1');
                    onSelectItem(net ? 'ce-lan' : item.id);
                  };
                  return (
                    <tr key={item.id}>
                      <th scope="row">
                        <button type="button" className="item-title-cell" onClick={showDetails}>
                          <span className="item-code">{item.code}</span>
                          <span className="item-name-zh">{net ? (english ? 'Wired network port' : '有线网络端口传导发射') : english ? item.nameEn : item.nameZh}</span>
                          {!english && <span className="item-name-en">{net ? 'Wired network port' : item.nameEn}</span>}
                        </button>
                        {item.id === 'ce' && portPicker(false)}
                      </th>
                      <td>
                        <span
                          className={`badge ${
                            item.category === 'emission' ? 'badge-emission' : 'badge-immunity'
                          }`}
                        >
                          {item.category === 'emission' ? tr('发射 EMI') : tr('抗扰度 EMS')}
                        </span>
                      </td>
                      {net ? <>
                        <td>
                          <div className="level-cell">
                            <span className="level-text">{english ? 'Check product scope and edition. Wired network supplement for Groups 1 and 2.' : '按产品适用文件确定版本。1 组、2 组的有线网络端口均有对应要求。'}</span>
                            <div className="clause-meta"><span className="mono">GB 4824—2025 · {english?'Table 7':'表 7'}</span>{renderStatusBadge('draft')}</div>
                          </div>
                        </td>
                        <td>
                          <div className="level-cell">
                            <span className="level-text">{english ? 'CISPR 11:2024 introduced LAN limits. Confirm the edition invoked by the medical standard.' : '网口限值来自 CISPR 11:2024，需另核医用并列标准引用的版本。'}</span>
                            <span className="mono">150 kHz–30 MHz · QP / AV</span>
                          </div>
                        </td>
                        <td><div className="level-cell"><b>GB 4824—2025</b><span>CISPR 11:2024</span><span>CISPR 32 · C.1</span></div></td>
                      </> : <>
                      <td>
                        <div className="level-cell">
                          <span className="level-text">{tr(item.yy9706.generalLevel)}</span>
                          <div className="clause-meta">
                            <span className="mono">{tr(item.yy9706.clause)}</span>
                            {renderStatusBadge(item.yy9706.reviewStatus)}
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="level-cell">
                          <span className="level-text">{tr(item.iecEd41.level)}</span>
                          <div className="clause-meta">
                            <span className="mono">{tr(item.iecEd41.clause)}</span>
                            {renderStatusBadge(item.iecEd41.reviewStatus)}
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="level-cell" style={{ minWidth: 150 }}>
                          <span className="mono" style={{ fontSize: '0.8rem', fontWeight: 600 }}>
                            {baseStd?.code ?? item.baseStandardId}
                          </span>
                          <span style={{ fontSize: '0.74rem', color: 'var(--ink-muted)' }}>
                            {baseStd?.baseIec}
                          </span>
                        </div>
                      </td>
                      </>}
                      <td>
                        <div className="row-actions">
                          <button
                            type="button"
                            className="icon-btn primary"
                            onClick={showDetails}
                          >
                            <FileText size={13} aria-hidden="true" />
                            {tr("规则与原理")}
                          </button>
                          {item.labSceneId && (
                            <button
                              type="button"
                              className="icon-btn"
                              onClick={() => onJumpToLab(item.labSceneId!, destination(item))}
                            >
                              <Box size={13} aria-hidden="true" />
                              {tr("3D 实验室")}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Native <dialog> Detail Drawer */}
      <dialog
        ref={dialogRef}
        className="detail-dialog"
        aria-labelledby="detail-dialog-title"
      >
        {activeItem && (
          <>
            <div className="dialog-head">
              <div>
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                  <span className="badge badge-neutral mono">{activeItem.code}</span>
                  <span
                    className={`badge ${
                      activeItem.category === 'emission' ? 'badge-emission' : 'badge-immunity'
                    }`}
                  >
                    {activeItem.category === 'emission' ? tr('发射 EMI') : tr('抗扰度 EMS')}
                  </span>
                </div>
                <h1 id="detail-dialog-title">
                  {activeItem.id === 'ce' ? L(topics[lan ? 'ce-lan' : 'ce'].title)
                    : <>{!english && activeItem.nameZh + ' · '}{activeItem.nameEn}</>}
                </h1>
              </div>
              <form method="dialog">
                <LanguageButton />
                <button
                  type="submit"
                  className="icon-btn"
                  aria-label={tr("关闭规则详情抽屉")}
                  autoFocus
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </form>
            </div>

            <div className="dialog-body" key={activeItem.id}>
              {activeItem.id === 'ce' && <div className="lan-rule-head">
                {portPicker(true)}
                <button type="button" className="icon-btn primary" onClick={()=>onJumpToLab(lanBench.id, target)}>
                  <Box size={14}/>{lan ? L(['网口 3D 布置', 'LAN setup']) : L(['电源口 3D 布置', 'Mains setup'])}
                </button>
              </div>}
              {lan ? <LanGuide /> : <>
              <p className="detail-description">{tr(activeItem.oneLiner)}</p>
              {/* Dual-Track Parameter Comparison */}
              <div className="detail-section">
                <h2>{tr("跨标准试验电平与原文出处")}</h2>
                <div className="compare-pair">
                  <div className="track-box">
                    <div className="track-box-head">
                      <span>YY 9706.102—2021</span>
                      {renderStatusBadge(activeItem.yy9706.reviewStatus)}
                    </div>
                    <div className="track-value">{tr(activeItem.yy9706.generalLevel)}</div>
                    {activeItem.yy9706.allOrSplit === 'split' && (
                      <>
                        <div className="track-sub">
                          <strong>{tr("生命支持：")}</strong>
                          {tr(activeItem.yy9706.lifeSupportLevel)}
                        </div>
                        <div className="track-sub">
                          <strong>{tr("非生命支持：")}</strong>
                          {tr(activeItem.yy9706.nonLifeSupportLevel)}
                        </div>
                      </>
                    )}
                    <div className="dimension-clause">{tr(activeItem.yy9706.clause)}</div>
                    <div style={{ fontSize: '0.73rem', color: 'var(--ink-muted)' }}>
                      {tr("来源：")}{tr(activeItem.yy9706.sourceRef)}
                    </div>
                  </div>

                  <div className="track-box">
                    <div className="track-box-head">
                      <span>IEC 60601-1-2 Ed 4.1</span>
                      {renderStatusBadge(activeItem.iecEd41.reviewStatus)}
                    </div>
                    <div className="track-value">{tr(activeItem.iecEd41.level)}</div>
                    <div className="dimension-clause">{tr(activeItem.iecEd41.clause)}</div>
                    <div style={{ fontSize: '0.73rem', color: 'var(--ink-muted)' }}>
                      {tr("来源：")}{tr(activeItem.iecEd41.sourceRef)}
                    </div>
                  </div>
                </div>
              </div>

              </>}
              {/* Tiered learning tabs */}
              <div className="detail-section">
                <h2>
                  <GraduationCap size={16} aria-hidden="true" />
                  {tr("分层原理与实操解读")}
                </h2>
                <div className="tablist" role="tablist" aria-label={tr("选择知识深度")}>
                  {(
                    [
                      ['level1', tr('L1 入门')],
                      ['level2', tr('L2 布置')],
                      ['level3', tr('L3 原理')],
                      ['level4', english?'L4 Debug':'L4 整改'],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      id={`learn-tab-${key}`}
                      type="button"
                      role="tab"
                      className="tab-btn"
                      aria-selected={learnTab === key}
                      aria-controls="learn-panel"
                      tabIndex={learnTab === key ? 0 : -1}
                      onKeyDown={navigateTabs}
                      onClick={() => setLearnTab(key)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <div
                  id="learn-panel"
                  role="tabpanel"
                  tabIndex={0}
                  aria-labelledby={`learn-tab-${learnTab}`}
                  className="tier-callout"
                >
                  {learnTab === 'level3'||learnTab==='level4'? lessonSummary(learnTab)
                    : lan ? tr(lanBench.components[0].levels[learnTab === 'level1' ? 'l1' : 'l2'])
                    : tr(activeItem.learn[learnTab])}
                </div>
              </div>

              {/* Applicability Conditions */}
              {!lan && <>
              <div className="detail-section">
                <h2>{tr("适用条件与执行要点")}</h2>
                <ul className="bullet-list">
                  {activeItem.conditions.map((c, idx) => (
                    <li key={idx}>{tr(c)}</li>
                  ))}
                </ul>
              </div>

              {/* Exceptions & Boundary Warnings */}
              <div className="detail-section exception-box">
                <h2>
                  <AlertTriangle size={15} aria-hidden="true" />
                  {tr("例外情况与易踩坑边界提示")}
                </h2>
                <ul className="bullet-list">
                  {activeItem.exceptions.map((ex, idx) => (
                    <li key={idx}>{tr(ex)}</li>
                  ))}
                </ul>
              </div>

              </>}
              {activeItem.labSceneId && (
                <div>
                  <button
                    type="button"
                    className="icon-btn primary"
                    onClick={() => {
                      const targetLab = activeItem.labSceneId!;
                      onJumpToLab(targetLab, target,learnTab==='level4'?4:learnTab==='level3'?3:undefined);
                    }}
                  >
                    <Box size={15} aria-hidden="true" />
                    {learnTab === 'level3' || learnTab === 'level4'
                      ? (english ? 'Open component notes' : '打开组件解说') + (learnTab === 'level4' ? ' · L4 →' : ' · L3 →')
                      : tr("进入对应 3D 互动实验室直观演练 →")}
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </dialog>
    </section>
  );
}
