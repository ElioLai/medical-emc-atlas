import { createContext, useContext } from 'react';
import content from './content.en.json';
import ui from './interface.en.json';
import { lanEnglish } from '../data/ceLan';

const messages: Record<string, string> = content;
const interfaceText: Record<string, string> = ui;
const original = (text: string) => text;

// Exact matches only. If a source entry changes, show the current source
// instead of silently serving an obsolete translation.
export function englishText(text: string) {
  if (Object.hasOwn(lanEnglish, text)) return lanEnglish[text];
  if (Object.hasOwn(interfaceText, text)) return interfaceText[text];
  return Object.hasOwn(messages, text) ? messages[text] : text;
}

export function initialLanguage() {
  const forced = new URLSearchParams(location.search).get('lang');
  if (forced === 'en' || forced === 'zh') return forced === 'en';
  try {
    const saved = localStorage.getItem('medical-emc-atlas.lang');
    if (saved === 'en' || saved === 'zh') return saved === 'en';
  } catch { /* Offline files may have no storage access. */ }
  return !navigator.language.toLowerCase().startsWith('zh');
}

export function rememberLanguage(english: boolean) {
  const lang = english ? 'en' : 'zh';
  try { localStorage.setItem('medical-emc-atlas.lang', lang); } catch { /* Memory only. */ }
  const url = new URL(location.href);
  if (url.searchParams.has('lang')) {
    url.searchParams.set('lang', lang);
    try { history.replaceState(history.state, '', url); } catch { /* Restricted file URL. */ }
  }
}

export const LanguageContext = createContext({ english: false, toggle: () => {} });

export function useLocale() {
  const { english, toggle } = useContext(LanguageContext);
  return { english, toggle, tr: english ? englishText : original };
}
