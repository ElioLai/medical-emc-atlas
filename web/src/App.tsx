import { LanguageContext, initialLanguage, rememberLanguage, useLocale } from './i18n/locale';
import { LanguageButton } from './components/LanguageButton';
import { useCallback, useLayoutEffect, useState } from 'react';
import { Box, ClipboardCheck, Info, Layers, Table2 } from 'lucide-react';
import { version } from '../package.json';
import brand from './brand.png';
import { AppAccess } from './pwa/AppAccess';
import { useStudyChoice } from './useStudyChoice';
import { LabViewer } from './components/LabViewer';
import { RulesMatrix } from './components/RulesMatrix';
import { StandardAtlas } from './components/StandardAtlas';
import { DataAuditPanel } from './components/DataAuditPanel';
import { DATA_UPDATED_AT, LAB_SCENES, TEST_ITEMS } from './data/registry';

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
  const [page, setPage] = useStudyChoice<PageId>('page', 'lab', ['lab', 'matrix', 'atlas', 'audit']);
  const [activeSceneId, setActiveSceneId] = useStudyChoice('scene', LAB_SCENES[0].id, LAB_SCENES.map(s => s.id));
  const [activeModeId, setActiveModeId] = useStudyChoice<string | null>(
    'mode', null, LAB_SCENES.flatMap(s => s.modes.map(m => m.id))
  );
  const [testItemId, setTestItemId] = useStudyChoice<string | null>('rule', null, TEST_ITEMS.map(t => t.id));

  const handleOpenTestItem = useCallback((testId: string) => {
    setTestItemId(testId);
    setPage('matrix');
  }, [setPage, setTestItemId]);

  const handleJumpToLab = useCallback((labSceneId: string, labModeId?: string) => {
    setTestItemId(null);
    setActiveSceneId(labSceneId);
    setActiveModeId(labModeId ?? null);
    setPage('lab');
  }, [setActiveSceneId, setActiveModeId, setPage, setTestItemId]);

  useLayoutEffect(() => { window.scrollTo(0, 0); }, [page]);

  const navItems: { id: PageId; label: string; short: string; icon: typeof Box }[] = [
    { id: 'lab', label: tr('3D 互动实验室'), short: tr('实验室'), icon: Box },
    { id: 'matrix', label: tr('规则与对照'), short: tr('查表'), icon: Table2 },
    { id: 'atlas', label: tr('标准全景'), short: tr('标准'), icon: Layers },
    { id: 'audit', label: tr('核对与架构'), short: tr('核对'), icon: ClipboardCheck },
  ];

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-inner">
          <div className="brand" title={tr('医疗 EMC 跨标准学习图谱')}>
            <img className="brand-mark" src={brand} alt="" width="44" height="44" />
            <div className="brand-text">
              <span className="brand-title">EMC Atlas</span>
              <span className="brand-sub">YY 9706.102—2021 · IEC 60601-1-2 Ed 4.1</span>
            </div>
          </div>

          <nav className="main-nav" aria-label={tr("主导航")}>
            {navItems.map(({ id, label, short, icon: Icon }) => (
              <button
                key={id}
                type="button"
                id={`nav-${id}`}
                className="nav-btn"
                aria-current={page === id ? 'page' : undefined}
                onClick={() => page === id ? window.scrollTo(0, 0) : setPage(id)}
              >
                <Icon size={18} aria-hidden="true" />
                <span className="nav-full">{label}</span>
                <span className="nav-short">{short}</span>
              </button>
            ))}
          </nav>
          <div className="header-actions">
            <LanguageButton />
            {import.meta.env.PROD && import.meta.env.ATLAS_PWA && <AppAccess />}
          </div>
        </div>
      </header>

      <main className="app-main">
        <div className="disclaimer-strip" role="note">
          <Info size={15} aria-hidden="true" />
          <span>
            <strong>{tr("溯源声明：")}</strong>{tr("本平台聚焦现行核心医疗 EMC 标准，所有数值均标注条款出处与核对状态，仅供学习与合规预研参考，正式申报请以现行有效标准原文为准。")}
          </span>
        </div>

        {page === 'lab' && (
          <LabViewer
            key={activeSceneId}
            activeSceneId={activeSceneId}
            activeModeId={activeModeId}
            onSelectScene={handleJumpToLab}
            onOpenTestItem={handleOpenTestItem}
          />
        )}

        {page === 'matrix' && (
          <RulesMatrix
            activeItemId={testItemId}
            onSelectItem={setTestItemId}
            onJumpToLab={handleJumpToLab}
          />
        )}

        {page === 'atlas' && <StandardAtlas onOpenTestItem={handleOpenTestItem} />}

        {page === 'audit' && <DataAuditPanel />}
      </main>

      <footer className="app-footer">
        <div className="footer-inner">
          <span>{tr("Medical EMC Atlas · Private-First 医疗器械 EMC 跨标准解析与 3D 教学平台")}</span>
          <span className="mono" style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
            v{version} · {tr("5 大 3D 实验室覆盖全 13 项 · 数据更新于")} {DATA_UPDATED_AT}
          </span>
          <span>{tr("数据驱动架构 · 严禁提交原版标准 PDF")}</span>
        </div>
      </footer>
    </div>
  );
}
