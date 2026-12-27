import { useRef } from 'react';
import { CheckCircle2, CloudOff, Download, HardDrive, RefreshCw, X } from 'lucide-react';
import { version } from '../../package.json';
import brand from '../brand.png';
import { DATA_UPDATED_AT } from '../data/registry';
import { lanDate } from '../data/ceLan';
import { useLocale } from '../i18n/locale';
import { useInstall } from './useInstall';
import { useOffline } from './useOffline';
import './access.css';

export function AppAccess() {
  const { tr, english } = useLocale();
  const dialog = useRef<HTMLDialogElement>(null);
  const { installed, canPrompt, install } = useInstall();
  const { online, cached, phase, check, apply } = useOffline();
  const update = phase === 'waiting' || phase === 'reload';
  const busy = phase === 'checking' || phase === 'applying';
  const Icon = update ? RefreshCw : !online ? CloudOff : installed ? HardDrive : Download;
  const title = installed ? tr('离线使用与更新') : tr('安装与离线使用');
  const status = {
    unsupported: tr('此环境不支持离线缓存，请通过 HTTPS 在浏览器中打开。'),
    checking: tr('正在检查更新…'),
    current: tr('已是最新版本'),
    failed: tr('更新检查未完成，请稍后重试。'),
    waiting: tr('新版已下载，准备好后可刷新启用。'),
    reload: tr('其他窗口已更新，刷新此窗口即可使用新版。'),
    applying: tr('正在启用新版…'),
    offline: tr('联网后将自动检查更新。'),
  };

  return (
    <>
      <button className="app-access" type="button" aria-haspopup="dialog" title={title}
        aria-label={update ? tr('有可用更新') : title} data-update={update}
        onClick={() => dialog.current?.showModal()}>
        <Icon size={17} aria-hidden="true" />
        <span>{update ? tr('更新') : !online ? tr('离线') : installed ? tr('应用') : tr('安装')}</span>
      </button>
      <dialog className="access-panel" ref={dialog} aria-labelledby="access-title"
        onClick={event => {
          if (event.target === dialog.current) dialog.current?.close();
        }}>
        <div className="access-content">
          <div className="access-head">
            <img src={brand} width="46" height="46" alt="" />
            <div>
              <h2 id="access-title">{title}</h2>
              <small>Medical EMC Atlas · v{version}</small>
            </div>
            <button type="button" aria-label={tr('关闭')} onClick={() => dialog.current?.close()}>
              <X size={19} aria-hidden="true" />
            </button>
          </div>
          <div className="access-status" data-ready={cached} role="status">
            {cached ? <CheckCircle2 aria-hidden="true" size={20} /> : <HardDrive aria-hidden="true" size={20} />}
            <div>
              <strong>{cached ? tr('离线可用') : busy ? tr('正在准备离线内容…') : tr('离线内容未就绪')}</strong>
              <p>{phase === 'unsupported' ? status.unsupported
                : cached ? tr('本机已保存双语查表、标准全景和全部 3D 实验室。')
                : tr('请保持联网，等到显示「离线可用」后再断网。')}</p>
              <small>{tr('数据更新于')} {DATA_UPDATED_AT}</small>
              <small>{english ? 'LAN supplement' : '网口补充'} {lanDate}</small>
            </div>
          </div>
          {phase !== 'unsupported' && (
            <div className="access-update">
              <span role="status">{!online && !update && !busy ? status.offline : status[phase]}</span>
              <button type="button" className={update ? 'icon-btn primary' : 'icon-btn'}
                disabled={busy || (!update && !online)} onClick={update ? apply : check}>
                <RefreshCw size={15} aria-hidden="true" />
                {update ? tr('刷新使用新版') : tr('检查更新')}
              </button>
            </div>
          )}
          <section className="access-install">
            <h3>{installed ? tr('已安装到本机') : tr('添加到桌面或主屏幕')}</h3>
            {!installed && canPrompt && (
              <button type="button" className="icon-btn primary" onClick={install}>
                <Download size={17} aria-hidden="true" />{tr('安装应用')}
              </button>
            )}
            {!installed && (
              <details open={!canPrompt}>
                <summary>{tr('手动安装方法')}</summary>
                <p><b>{tr('安卓或电脑')}</b> {tr('在 Chrome 或 Edge 菜单中选择「安装应用」或「添加到主屏幕」。')}</p>
                <p><b>iPhone / iPad</b> {tr('在 Safari 点「分享」→「添加到主屏幕」，如有「作为网页 App 打开」请开启。')}</p>
                <p><b>Mac</b> {tr('在 Safari 点「分享」→「添加到程序坞」。')}</p>
              </details>
            )}
            <p className="access-note">{tr('学习位置仅保存在当前浏览器或应用中，不跨设备同步。清除站点数据会移除离线内容和记录。')}</p>
          </section>
        </div>
      </dialog>
    </>
  );
}
