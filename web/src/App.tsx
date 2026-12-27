import { LanguageContext, initialLanguage, rememberLanguage, useLocale } from './i18n/locale';
import { LanguageButton } from './components/LanguageButton';
import { useCallback, useLayoutEffect, useState } from 'react';
import { Activity, Box, ClipboardCheck, Layers, Table2 } from 'lucide-react';
import { LabViewer } from './components/LabViewer';
import { RulesMatrix } from './components/RulesMatrix';
import { StandardAtlas } from './components/StandardAtlas';
import { DataAuditPanel } from './components/DataAuditPanel';
import { DATA_UPDATED_AT } from './data/registry';

type PageId = 'lab' | 'matrix' | 'atlas' | 'audit';

export default function App() {
  const [english, setEnglish] = useState(initialLanguage);
  const toggle = () => {
    rememberLanguage(!english);
    setEnglish(!english);
  };
  useLayoutEffect(() => {
    document.documentElement.lang = english ? 'en' : 'zh-CN';
    document.title = english ? 'Medical EMC Atlas · Standards and 3D Labs'
      : '医疗 EMC 跨标准解析与 3D 互动实验室 · Medical EMC Atlas';
  }, [english]);

  return <LanguageContext.Provider value={{ english, toggle }}><Atlas /></LanguageContext.Provider>;
}

function Atlas() {
  const { tr } = useLocale();
  const [page, setPage] = useState<PageId>('lab');
  const [activeSceneId, setActiveSceneId] = useState<string>('chamber-3m');
  const [pendingLabModeId, setPendingLabModeId] = useState<string | null>(null);
  const [pendingTestItemId, setPendingTestItemId] = useState<string | null>(null);

  const handleOpenTestItem = useCallback((testId: string) => {
    setPendingTestItemId(testId);
    setPage('matrix');
  }, []);

  const handleClearPendingItem = useCallback(() => {
    setPendingTestItemId(null);
  }, []);

  const handleJumpToLab = useCallback((labSceneId: string, labModeId?: string) => {
    setActiveSceneId(labSceneId);
    setPendingLabModeId(labModeId ?? null);
    setPage('lab');
  }, []);

  const handleClearPendingLabMode = useCallback(() => {
    setPendingLabModeId(null);
  }, []);

  const navItems: { id: PageId; label: string; icon: typeof Box }[] = [
    { id: 'lab', label: tr('3D 互动实验室'), icon: Box },
    { id: 'matrix', label: tr('规则与对照'), icon: Table2 },
    { id: 'atlas', label: tr('标准全景'), icon: Layers },
    { id: 'audit', label: tr('核对与架构'), icon: ClipboardCheck },
  ];

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-inner">
          <div className="brand">
            <div className="brand-mark" aria-hidden="true">
              <Activity size={19} strokeWidth={2.3} />
            </div>
            <div className="brand-text">
              <span className="brand-title">{tr("医疗 EMC 跨标准学习图谱")}</span>
              <span className="brand-sub">YY 9706.102—2021 · IEC 60601-1-2 Ed 4.1</span>
            </div>
          </div>

          <LanguageButton />
          <nav className="main-nav" aria-label={tr("主导航")}>
            {navItems.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                id={`nav-${id}`}
                className="nav-btn"
                aria-current={page === id ? 'page' : undefined}
                onClick={() => {
                  setPage(id);
                  window.scrollTo(0, 0);
                }}
              >
                <Icon size={16} aria-hidden="true" />
                {label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="app-main">
        <div className="disclaimer-strip" role="note">
          <span>
            <strong>{tr("溯源声明：")}</strong>{tr("本平台聚焦现行核心医疗 EMC 标准，所有数值均标注条款出处与核对状态，仅供学习与合规预研参考，正式申报请以现行有效标准原文为准。")}
          </span>
          <span className="mono" style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
            {tr("v1.5 · 5 大 3D 实验室覆盖全 13 项 · 更新于")} {DATA_UPDATED_AT}
          </span>
        </div>

        {page === 'lab' && (
          <LabViewer
            activeSceneId={activeSceneId}
            initialModeId={pendingLabModeId}
            onClearInitialMode={handleClearPendingLabMode}
            onSelectScene={(sid, mid) => {
              setPendingLabModeId(mid ?? null);
              setActiveSceneId(sid);
            }}
            onOpenTestItem={handleOpenTestItem}
          />
        )}

        {page === 'matrix' && (
          <RulesMatrix
            initialItemId={pendingTestItemId}
            onClearInitialItem={handleClearPendingItem}
            onJumpToLab={handleJumpToLab}
          />
        )}

        {page === 'atlas' && <StandardAtlas onOpenTestItem={handleOpenTestItem} />}

        {page === 'audit' && <DataAuditPanel />}
      </main>

      <footer className="app-footer">
        <div className="footer-inner">
          <span>{tr("Medical EMC Atlas · Private-First 医疗器械 EMC 跨标准解析与 3D 教学平台")}</span>
          <span>{tr("数据驱动架构 · 严禁提交原版标准 PDF")}</span>
        </div>
      </footer>
    </div>
  );
}
