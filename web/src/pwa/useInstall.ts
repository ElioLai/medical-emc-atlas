import { useEffect, useState } from 'react';

interface InstallPrompt extends Event {
  prompt(): Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

type AppNavigator = Navigator & { standalone?: boolean; install?: () => Promise<unknown> };

export function useInstall() {
  const browser = navigator as AppNavigator;
  const [installed, setInstalled] = useState(() =>
    browser.standalone === true || window.matchMedia('(display-mode: standalone)').matches
  );
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    function onPrompt(event: Event) {
      event.preventDefault();
      setPrompt(event as InstallPrompt);
      setFallback(false);
    }
    const onInstall = () => setInstalled(true);
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstall);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstall);
    };
  }, []);

  async function install() {
    // Only a user gesture can open the browser's installation dialog.
    try {
      if (prompt) {
        setPrompt(null);
        await prompt.prompt();
      } else if (browser.install) {
        await browser.install();
        setInstalled(true);
      }
    } catch {
      setFallback(true);
    }
  }

  const canPrompt = !fallback && (prompt !== null || typeof browser.install === 'function');
  return { installed, canPrompt, install };
}
