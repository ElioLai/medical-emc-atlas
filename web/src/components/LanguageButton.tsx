import { Languages } from 'lucide-react';
import { useLocale } from '../i18n/locale';

export function LanguageButton() {
  const { english, toggle } = useLocale();
  return (
    <button type="button" className="language-switch" onClick={toggle}
      lang={english ? 'zh-CN' : 'en'} aria-label={english ? '切换到中文' : 'Switch to English'}>
      <Languages size={16} aria-hidden="true" />
      {english ? '中文' : 'English'}
    </button>
  );
}
